import { useState, useCallback } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, Transaction } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from '@solana/spl-token';
import * as tokenService from '../services/tokenService';
import { useToken } from './useToken';

// Token configuration
const TOKEN_MINT_ADDRESS = process.env.REACT_APP_TOKEN_MINT_ADDRESS || '';
const TOKEN_DECIMALS = 9;

interface StakingResult {
  signature: string | null;
  isLoading: boolean;
  error: string | null;
}

export const useStaking = () => {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const { balance, fetchBalance } = useToken();
  const [stakingResult, setStakingResult] = useState<StakingResult>({
    signature: null,
    isLoading: false,
    error: null
  });

  /**
   * Stake tokens for a match
   * @param amount Amount to stake (in whole units)
   * @param opponent Optional opponent wallet address
   * @returns Transaction signature
   */
  const stakeTokens = useCallback(async (
    amount: number,
    opponent?: string
  ): Promise<string | null> => {
    if (!publicKey) {
      setStakingResult({
        signature: null,
        isLoading: false,
        error: 'Wallet not connected'
      });
      return null;
    }

    if (!TOKEN_MINT_ADDRESS) {
      setStakingResult({
        signature: null,
        isLoading: false,
        error: 'Token mint address not configured'
      });
      return null;
    }

    try {
      setStakingResult({
        signature: null,
        isLoading: true,
        error: null
      });

      // For now, we'll just transfer tokens to a temporary escrow account
      // In a real implementation, you would interact with your staking program
      
      // Create a temporary escrow account (in practice, this would be a PDA)
      const escrowAccount = new PublicKey('11111111111111111111111111111111');
      
      // Get sender's associated token account
      const senderTokenAccount = await getAssociatedTokenAddress(
        TOKEN_PROGRAM_ID,
        publicKey,
        new PublicKey(TOKEN_MINT_ADDRESS)
      );
      
      // Convert amount to smallest unit
      const amountInSmallestUnit = BigInt(Math.floor(amount * Math.pow(10, TOKEN_DECIMALS)));
      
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
      
      setStakingResult({
        signature,
        isLoading: false,
        error: null
      });
      
      // Refresh balance after successful stake
      await fetchBalance();
      
      return signature;
    } catch (error) {
      console.error('Error staking tokens:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to stake tokens';
      
      setStakingResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      
      return null;
    }
  }, [connection, publicKey, sendTransaction, fetchBalance]);

  /**
   * Unstake tokens (withdraw from escrow)
   * @param amount Amount to unstake (in whole units)
   * @returns Transaction signature
   */
  const unstakeTokens = useCallback(async (
    amount: number
  ): Promise<string | null> => {
    if (!publicKey) {
      setStakingResult({
        signature: null,
        isLoading: false,
        error: 'Wallet not connected'
      });
      return null;
    }

    if (!TOKEN_MINT_ADDRESS) {
      setStakingResult({
        signature: null,
        isLoading: false,
        error: 'Token mint address not configured'
      });
      return null;
    }

    try {
      setStakingResult({
        signature: null,
        isLoading: true,
        error: null
      });

      // For now, we'll just transfer tokens from a temporary escrow account
      // In a real implementation, you would interact with your staking program
      
      // Create a temporary escrow account (in practice, this would be a PDA)
      const escrowAccount = new PublicKey('11111111111111111111111111111111');
      
      // Get recipient's associated token account
      const recipientTokenAccount = await getAssociatedTokenAddress(
        TOKEN_PROGRAM_ID,
        publicKey,
        new PublicKey(TOKEN_MINT_ADDRESS)
      );
      
      // Convert amount to smallest unit
      const amountInSmallestUnit = BigInt(Math.floor(amount * Math.pow(10, TOKEN_DECIMALS)));
      
      // Import createTransferInstruction dynamically to avoid import issues
      const { createTransferInstruction } = await import('@solana/spl-token');
      
      // Create transfer instruction from escrow (requires authority)
      const transferInstruction = createTransferInstruction(
        escrowAccount,
        recipientTokenAccount,
        publicKey, // In practice, this would be the program authority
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
      
      setStakingResult({
        signature,
        isLoading: false,
        error: null
      });
      
      // Refresh balance after successful unstake
      await fetchBalance();
      
      return signature;
    } catch (error) {
      console.error('Error unstaking tokens:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to unstake tokens';
      
      setStakingResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      
      return null;
    }
  }, [connection, publicKey, sendTransaction, fetchBalance]);

  /**
   * Distribute winnings to winner
   * @param winner Winner wallet address
   * @param amount Amount to distribute (in whole units)
   * @returns Transaction signature
   */
  const distributeWinnings = useCallback(async (
    winner: string,
    amount: number
  ): Promise<string | null> => {
    if (!publicKey) {
      setStakingResult({
        signature: null,
        isLoading: false,
        error: 'Wallet not connected'
      });
      return null;
    }

    if (!TOKEN_MINT_ADDRESS) {
      setStakingResult({
        signature: null,
        isLoading: false,
        error: 'Token mint address not configured'
      });
      return null;
    }

    try {
      setStakingResult({
        signature: null,
        isLoading: true,
        error: null
      });

      // For now, we'll just transfer tokens from a temporary escrow account
      // In a real implementation, your program would handle this automatically
      
      // Create a temporary escrow account (in practice, this would be a PDA)
      const escrowAccount = new PublicKey('11111111111111111111111111111111');
      const winnerPublicKey = new PublicKey(winner);
      
      // Get winner's associated token account
      const winnerTokenAccount = await getAssociatedTokenAddress(
        TOKEN_PROGRAM_ID,
        winnerPublicKey,
        new PublicKey(TOKEN_MINT_ADDRESS)
      );
      
      // Convert amount to smallest unit
      const amountInSmallestUnit = BigInt(Math.floor(amount * Math.pow(10, TOKEN_DECIMALS)));
      
      // Import createTransferInstruction dynamically to avoid import issues
      const { createTransferInstruction } = await import('@solana/spl-token');
      
      // Create transfer instruction from escrow to winner (requires authority)
      const transferInstruction = createTransferInstruction(
        escrowAccount,
        winnerTokenAccount,
        publicKey, // In practice, this would be the program authority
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
      
      setStakingResult({
        signature,
        isLoading: false,
        error: null
      });
      
      return signature;
    } catch (error) {
      console.error('Error distributing winnings:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to distribute winnings';
      
      setStakingResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      
      return null;
    }
  }, [connection, publicKey, sendTransaction]);

  return {
    balance,
    stakeSignature: stakingResult.signature,
    isStaking: stakingResult.isLoading,
    stakeError: stakingResult.error,
    stakeTokens,
    unstakeTokens,
    distributeWinnings
  };
};