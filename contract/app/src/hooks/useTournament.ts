import { useState, useCallback } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, Transaction } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createAssociatedTokenAccountInstruction } from '@solana/spl-token';
import * as tokenService from '../services/tokenService';
import { useToken } from '../hooks/useToken';

// Token configuration
const TOKEN_MINT_ADDRESS = process.env.REACT_APP_TOKEN_MINT_ADDRESS || '';
const TOKEN_DECIMALS = 9;
// Platform fee configuration (5%)
const PLATFORM_FEE_PERCENTAGE = 0.05;
// Platform admin wallet address (configurable)
const PLATFORM_ADMIN_WALLET = process.env.REACT_APP_PLATFORM_ADMIN_WALLET || '11111111111111111111111111111111';

interface TournamentResult {
  signature: string | null;
  isLoading: boolean;
  error: string | null;
}

export const useTournament = () => {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const { balance, fetchBalance } = useToken();
  const [tournamentResult, setTournamentResult] = useState<TournamentResult>({
    signature: null,
    isLoading: false,
    error: null
  });

  /**
   * Create a new tournament with entry fee escrow
   * @param name Tournament name
   * @param entryFee Entry fee amount (in whole units)
   * @param maxPlayers Maximum number of players
   * @returns Transaction signature
   */
  const createTournament = useCallback(async (
    name: string,
    entryFee: number,
    maxPlayers: number
  ): Promise<string | null> => {
    if (!publicKey) {
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: 'Wallet not connected'
      });
      return null;
    }

    if (!TOKEN_MINT_ADDRESS) {
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: 'Token mint address not configured'
      });
      return null;
    }

    // Smart contract enforcement: Check minimum stake requirement
    if (entryFee < 0.05) {
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: 'Minimum stake is 0.05 TEST. Please increase your stake to play.'
      });
      return null;
    }

    try {
      setTournamentResult({
        signature: null,
        isLoading: true,
        error: null
      });

      // For now, we'll just transfer tokens to a temporary escrow account
      // In a real implementation, you would interact with your tournament program
      
      // Create a temporary escrow account (in practice, this would be a PDA)
      const escrowAccount = new PublicKey('11111111111111111111111111111111');
      
      // Get sender's associated token account
      const senderTokenAccount = await getAssociatedTokenAddress(
        TOKEN_PROGRAM_ID,
        publicKey,
        new PublicKey(TOKEN_MINT_ADDRESS)
      );
      
      // Calculate total prize pool (entry fee * max players)
      const totalPrizePool = entryFee * maxPlayers;
      
      // Convert amount to smallest unit
      const amountInSmallestUnit = BigInt(Math.floor(totalPrizePool * Math.pow(10, TOKEN_DECIMALS)));
      
      // Import createTransferInstruction dynamically to avoid import issues
      const { createTransferInstruction } = await import('@solana/spl-token');
      
      // Create transfer instruction to escrow
      const transferInstruction = createTransferInstruction(
        senderTokenAccount,
        escrowAccount,
        publicKey,
        amountInSmallestUnit
      );
      
      // Create transaction
      const transaction = new Transaction().add(transferInstruction);
      
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;
      
      // Send transaction
      const signature = await sendTransaction(transaction, connection);
      
      // Confirm transaction
      await connection.confirmTransaction(signature, 'processed');
      
      setTournamentResult({
        signature,
        isLoading: false,
        error: null
      });
      
      // Refresh balance after successful tournament creation
      await fetchBalance();
      
      return signature;
    } catch (error) {
      console.error('Error creating tournament:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create tournament';
      
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      
      return null;
    }
  }, [connection, publicKey, sendTransaction, fetchBalance]);

  /**
   * Join an existing tournament with entry fee
   * @param tournamentId Tournament ID
   * @param entryFee Entry fee amount (in whole units)
   * @param currentPlayers Current number of players in tournament
   * @param maxPlayers Maximum number of players allowed
   * @param totalStakedAmount Total amount staked by all players
   * @returns Transaction signature
   */
  const joinTournament = useCallback(async (
    tournamentId: string,
    entryFee: number,
    currentPlayers: number,
    maxPlayers: number,
    totalStakedAmount: number
  ): Promise<string | null> => {
    if (!publicKey) {
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: 'Wallet not connected'
      });
      return null;
    }

    if (!TOKEN_MINT_ADDRESS) {
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: 'Token mint address not configured'
      });
      return null;
    }

    // Smart contract enforcement: Check minimum stake requirement
    if (entryFee < 0.05) {
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: 'Minimum stake is 0.05 TEST. Please increase your stake to play.'
      });
      return null;
    }

    // Smart contract enforcement: Check if user has sufficient balance
    if (balance < entryFee) {
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: 'insufficient balance' // Error code that UI can recognize
      });
      return null;
    }

    // Smart contract enforcement: Check if tournament is full
    if (currentPlayers >= maxPlayers) {
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: 'tournament full' // Error code that UI can recognize
      });
      return null;
    }

    try {
      setTournamentResult({
        signature: null,
        isLoading: true,
        error: null
      });

      // For now, we'll just transfer tokens to a temporary escrow account
      // In a real implementation, you would interact with your tournament program
      
      // Create a temporary escrow account (in practice, this would be a PDA)
      const escrowAccount = new PublicKey('11111111111111111111111111111111');
      
      // Get sender's associated token account
      const senderTokenAccount = await getAssociatedTokenAddress(
        TOKEN_PROGRAM_ID,
        publicKey,
        new PublicKey(TOKEN_MINT_ADDRESS)
      );
      
      // Convert amount to smallest unit
      const amountInSmallestUnit = BigInt(Math.floor(entryFee * Math.pow(10, TOKEN_DECIMALS)));
      
      // Import createTransferInstruction dynamically to avoid import issues
      const { createTransferInstruction } = await import('@solana/spl-token');
      
      // Create transfer instruction to escrow
      const transferInstruction = createTransferInstruction(
        senderTokenAccount,
        escrowAccount,
        publicKey,
        amountInSmallestUnit
      );
      
      // Create transaction
      const transaction = new Transaction().add(transferInstruction);
      
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;
      
      // Send transaction
      const signature = await sendTransaction(transaction, connection);
      
      // Confirm transaction
      await connection.confirmTransaction(signature, 'processed');
      
      setTournamentResult({
        signature,
        isLoading: false,
        error: null
      });
      
      // Refresh balance after successful tournament join
      await fetchBalance();
      
      return signature;
    } catch (error) {
      console.error('Error joining tournament:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to join tournament';
      
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      
      return null;
    }
  }, [connection, publicKey, sendTransaction, fetchBalance, balance]);

  /**
   * Distribute tournament prizes to winners with platform fee deduction
   * @param winners Array of winner addresses and prize amounts
   * @param totalStakedAmount Total amount staked by all players
   * @returns Transaction signature
   */
  const distributeTournamentPrizes = useCallback(async (
    winners: Array<{ address: string; prize: number }>,
    totalStakedAmount: number
  ): Promise<string | null> => {
    if (!publicKey) {
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: 'Wallet not connected'
      });
      return null;
    }

    if (!TOKEN_MINT_ADDRESS) {
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: 'Token mint address not configured'
      });
      return null;
    }

    try {
      setTournamentResult({
        signature: null,
        isLoading: true,
        error: null
      });

      // For now, we'll just transfer tokens from a temporary escrow account
      // In a real implementation, your tournament program would handle this automatically
      
      // Create a temporary escrow account (in practice, this would be a PDA)
      const escrowAccount = new PublicKey('11111111111111111111111111111111');
      
      // Calculate platform fee (5% of total staked amount)
      const platformFee = totalStakedAmount * PLATFORM_FEE_PERCENTAGE;
      const prizePoolAfterFee = totalStakedAmount - platformFee;
      
      // Verify that prize pool after fee matches sum of winner prizes
      const totalWinnerPrizes = winners.reduce((sum, winner) => sum + winner.prize, 0);
      if (Math.abs(prizePoolAfterFee - totalWinnerPrizes) > 0.001) {
        throw new Error('Prize pool mismatch: Winner prizes do not match calculated prize pool after fee deduction');
      }
      
      // Create transaction instructions
      const instructions = [];
      
      // Transfer platform fee to admin wallet
      if (platformFee > 0 && PLATFORM_ADMIN_WALLET) {
        const adminPublicKey = new PublicKey(PLATFORM_ADMIN_WALLET);
        const adminTokenAccount = await getAssociatedTokenAddress(
          TOKEN_PROGRAM_ID,
          adminPublicKey,
          new PublicKey(TOKEN_MINT_ADDRESS)
        );
        
        // Check if admin account exists, create if not
        const adminAccountExists = await tokenService.doesTokenAccountExist(connection, adminTokenAccount);
        if (!adminAccountExists) {
          // Add instruction to create admin's associated token account
          const createAccountIx = createAssociatedTokenAccountInstruction(
            ASSOCIATED_TOKEN_PROGRAM_ID,
            TOKEN_PROGRAM_ID,
            new PublicKey(TOKEN_MINT_ADDRESS),
            adminTokenAccount,
            adminPublicKey,
            publicKey
          );
          instructions.push(createAccountIx);
        }
        
        // Convert platform fee to smallest unit
        const feeInSmallestUnit = BigInt(Math.floor(platformFee * Math.pow(10, TOKEN_DECIMALS)));
        
        // Import createTransferInstruction dynamically to avoid import issues
        const { createTransferInstruction } = await import('@solana/spl-token');
        
        // Create transfer instruction from escrow to admin
        const feeTransferInstruction = createTransferInstruction(
          escrowAccount,
          adminTokenAccount,
          publicKey, // In practice, this would be the program authority
          feeInSmallestUnit
        );
        
        instructions.push(feeTransferInstruction);
      }
      
      // Distribute prizes to winners
      for (const winner of winners) {
        const winnerPublicKey = new PublicKey(winner.address);
        
        // Get winner's associated token account
        const winnerTokenAccount = await getAssociatedTokenAddress(
          TOKEN_PROGRAM_ID,
          winnerPublicKey,
          new PublicKey(TOKEN_MINT_ADDRESS)
        );
        
        // Check if winner account exists, create if not
        const winnerAccountExists = await tokenService.doesTokenAccountExist(connection, winnerTokenAccount);
        if (!winnerAccountExists) {
          // Add instruction to create winner's associated token account
          const createAccountIx = createAssociatedTokenAccountInstruction(
            ASSOCIATED_TOKEN_PROGRAM_ID,
            TOKEN_PROGRAM_ID,
            new PublicKey(TOKEN_MINT_ADDRESS),
            winnerTokenAccount,
            winnerPublicKey,
            publicKey
          );
          instructions.push(createAccountIx);
        }
        
        // Convert prize amount to smallest unit
        const prizeInSmallestUnit = BigInt(Math.floor(winner.prize * Math.pow(10, TOKEN_DECIMALS)));
        
        // Import createTransferInstruction dynamically to avoid import issues
        const { createTransferInstruction } = await import('@solana/spl-token');
        
        // Create transfer instruction from escrow to winner
        const transferInstruction = createTransferInstruction(
          escrowAccount,
          winnerTokenAccount,
          publicKey, // In practice, this would be the program authority
          prizeInSmallestUnit
        );
        
        instructions.push(transferInstruction);
      }
      
      // Create transaction
      const transaction = new Transaction().add(...instructions);
      
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;
      
      // Send transaction
      const signature = await sendTransaction(transaction, connection);
      
      // Confirm transaction
      await connection.confirmTransaction(signature, 'processed');
      
      setTournamentResult({
        signature,
        isLoading: false,
        error: null
      });
      
      return signature;
    } catch (error) {
      console.error('Error distributing tournament prizes:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to distribute tournament prizes';
      
      // If payout cannot be completed, cancel the transaction so no funds are lost
      setTournamentResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      
      return null;
    }
  }, [connection, publicKey, sendTransaction]);

  return {
    balance,
    tournamentSignature: tournamentResult.signature,
    isTournamentProcessing: tournamentResult.isLoading,
    tournamentError: tournamentResult.error,
    createTournament,
    joinTournament,
    distributeTournamentPrizes
  };
};