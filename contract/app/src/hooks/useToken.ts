import { useState, useEffect, useCallback } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import * as tokenService from '../services/tokenService';

// Token configuration
const TOKEN_MINT_ADDRESS = process.env.REACT_APP_TOKEN_MINT_ADDRESS || '';
const TOKEN_DECIMALS = 9; // Standard for most SPL tokens

interface TokenBalance {
  balance: number;
  isLoading: boolean;
  error: string | null;
}

interface TokenTransferResult {
  signature: string | null;
  isLoading: boolean;
  error: string | null;
}

export const useToken = () => {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, signTransaction } = useWallet();
  const [balance, setBalance] = useState<TokenBalance>({
    balance: 0,
    isLoading: true,
    error: null
  });
  const [transferResult, setTransferResult] = useState<TokenTransferResult>({
    signature: null,
    isLoading: false,
    error: null
  });

  /**
   * Fetch token balance for connected wallet
   */
  const fetchBalance = useCallback(async () => {
    if (!publicKey || !TOKEN_MINT_ADDRESS) {
      setBalance({
        balance: 0,
        isLoading: false,
        error: !TOKEN_MINT_ADDRESS ? 'Token mint address not configured' : null
      });
      return;
    }

    try {
      setBalance(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Get or create associated token account
      try {
        await tokenService.getOrCreateAssociatedTokenAccount(
          connection,
          { publicKey, signTransaction } as any,
          TOKEN_MINT_ADDRESS
        );
      } catch (error) {
        console.warn('Could not create token account:', error);
        // Continue even if we can't create the account
      }
      
      const tokenBalance = await tokenService.getTokenBalance(
        connection,
        publicKey,
        TOKEN_MINT_ADDRESS,
        TOKEN_DECIMALS
      );
      
      setBalance({
        balance: tokenBalance,
        isLoading: false,
        error: null
      });
    } catch (error) {
      console.error('Error fetching token balance:', error);
      setBalance({
        balance: 0,
        isLoading: false,
        error: 'Failed to fetch token balance'
      });
    }
  }, [connection, publicKey]);

  /**
   * Transfer tokens to another wallet
   * @param recipient Recipient wallet address
   * @param amount Amount to transfer (in whole units)
   */
  const transferTokens = useCallback(async (
    recipient: string,
    amount: number
  ): Promise<string | null> => {
    if (!publicKey || !signTransaction) {
      setTransferResult({
        signature: null,
        isLoading: false,
        error: 'Wallet not connected'
      });
      return null;
    }

    if (!TOKEN_MINT_ADDRESS) {
      setTransferResult({
        signature: null,
        isLoading: false,
        error: 'Token mint address not configured'
      });
      return null;
    }

    // Check if user has sufficient balance
    if (balance.balance < amount) {
      const errorMessage = `Insufficient TEST token balance. You need ${amount} TEST tokens but only have ${balance.balance || 0} TEST tokens.`;
      setTransferResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      return null;
    }

    try {
      setTransferResult({
        signature: null,
        isLoading: true,
        error: null
      });

      // Create transfer transaction
      const transaction = await tokenService.createTokenTransferTransaction(
        connection,
        { publicKey, signTransaction } as any,
        TOKEN_MINT_ADDRESS,
        recipient,
        amount,
        TOKEN_DECIMALS
      );

      // Send transaction
      const signature = await sendTransaction(transaction, connection);
      
      // Confirm transaction
      await connection.confirmTransaction(signature, 'processed');
      
      setTransferResult({
        signature,
        isLoading: false,
        error: null
      });
      
      // Refresh balance after successful transfer
      await fetchBalance();
      
      return signature;
    } catch (error) {
      console.error('Error transferring tokens:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to transfer tokens';
      
      setTransferResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      
      return null;
    }
  }, [connection, publicKey, signTransaction, sendTransaction, fetchBalance, balance.balance]);

  /**
   * Escrow tokens for a match
   * @param amount Amount to escrow (in whole units)
   * @param escrowAccount Escrow account address (PDA)
   */
  const escrowTokens = useCallback(async (
    amount: number,
    escrowAccount: string
  ): Promise<string | null> => {
    if (!publicKey || !signTransaction) {
      setTransferResult({
        signature: null,
        isLoading: false,
        error: 'Wallet not connected'
      });
      return null;
    }

    if (!TOKEN_MINT_ADDRESS) {
      setTransferResult({
        signature: null,
        isLoading: false,
        error: 'Token mint address not configured'
      });
      return null;
    }

    // Check if user has sufficient balance
    if (balance.balance < amount) {
      const errorMessage = `Insufficient TEST token balance. You need ${amount} TEST tokens but only have ${balance.balance || 0} TEST tokens.`;
      setTransferResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      return null;
    }

    try {
      setTransferResult({
        signature: null,
        isLoading: true,
        error: null
      });

      // Create escrow transaction
      const transaction = await tokenService.createEscrowTransaction(
        connection,
        { publicKey, signTransaction } as any,
        TOKEN_MINT_ADDRESS,
        amount,
        TOKEN_DECIMALS,
        new PublicKey(escrowAccount)
      );

      // Send transaction
      const signature = await sendTransaction(transaction, connection);
      
      // Confirm transaction
      await connection.confirmTransaction(signature, 'processed');
      
      setTransferResult({
        signature,
        isLoading: false,
        error: null
      });
      
      // Refresh balance after successful escrow
      await fetchBalance();
      
      return signature;
    } catch (error) {
      console.error('Error escrowing tokens:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to escrow tokens';
      
      setTransferResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      
      return null;
    }
  }, [connection, publicKey, signTransaction, sendTransaction, fetchBalance, balance.balance]);

  /**
   * Release escrowed tokens to winner
   * @param winner Winner wallet address
   * @param amount Amount to release (in whole units)
   * @param escrowAccount Escrow account address (PDA)
   */
  const releaseEscrowTokens = useCallback(async (
    winner: string,
    amount: number,
    escrowAccount: string
  ): Promise<string | null> => {
    if (!publicKey || !signTransaction) {
      setTransferResult({
        signature: null,
        isLoading: false,
        error: 'Wallet not connected'
      });
      return null;
    }

    if (!TOKEN_MINT_ADDRESS) {
      setTransferResult({
        signature: null,
        isLoading: false,
        error: 'Token mint address not configured'
      });
      return null;
    }

    try {
      setTransferResult({
        signature: null,
        isLoading: true,
        error: null
      });

      // Create release transaction
      const transaction = await tokenService.createReleaseEscrowTransaction(
        connection,
        { publicKey, signTransaction } as any,
        TOKEN_MINT_ADDRESS,
        winner,
        amount,
        TOKEN_DECIMALS,
        new PublicKey(escrowAccount)
      );

      // Send transaction
      const signature = await sendTransaction(transaction, connection);
      
      // Confirm transaction
      await connection.confirmTransaction(signature, 'processed');
      
      setTransferResult({
        signature,
        isLoading: false,
        error: null
      });
      
      // Refresh balance after successful release
      await fetchBalance();
      
      return signature;
    } catch (error) {
      console.error('Error releasing escrowed tokens:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to release escrowed tokens';
      
      setTransferResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      
      return null;
    }
  }, [connection, publicKey, signTransaction, sendTransaction, fetchBalance]);

  /**
   * Mint tokens to user's wallet (for registration bonus)
   * @param amount Amount to mint (in whole units)
   */
  const mintTokens = useCallback(async (
    amount: number
  ): Promise<string | null> => {
    if (!publicKey || !signTransaction) {
      setTransferResult({
        signature: null,
        isLoading: false,
        error: 'Wallet not connected'
      });
      return null;
    }

    if (!TOKEN_MINT_ADDRESS) {
      setTransferResult({
        signature: null,
        isLoading: false,
        error: 'Token mint address not configured'
      });
      return null;
    }

    try {
      setTransferResult({
        signature: null,
        isLoading: true,
        error: null
      });

      // In a real implementation, you would:
      // 1. Create a transaction to call the program's mint instruction
      // 2. Send the transaction
      // 3. Confirm the transaction
      
      // For now, we'll simulate this with a timeout and just update the balance
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Refresh balance after "minting"
      await fetchBalance();
      
      setTransferResult({
        signature: 'mock-signature-' + Date.now(),
        isLoading: false,
        error: null
      });
      
      return 'mock-signature-' + Date.now();
    } catch (error) {
      console.error('Error minting tokens:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to mint tokens';
      
      setTransferResult({
        signature: null,
        isLoading: false,
        error: errorMessage
      });
      
      return null;
    }
  }, [connection, publicKey, signTransaction, fetchBalance]);

  // Fetch balance when wallet connects or changes
  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  // Refresh balance every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (publicKey) {
        fetchBalance();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [publicKey, fetchBalance]);

  return {
    balance: balance.balance,
    isLoading: balance.isLoading,
    balanceError: balance.error,
    transferSignature: transferResult.signature,
    isTransferring: transferResult.isLoading,
    transferError: transferResult.error,
    fetchBalance,
    transferTokens,
    escrowTokens,
    releaseEscrowTokens,
    mintTokens
  };
};