import { Connection, PublicKey, Keypair } from '@solana/web3.js';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { useCallback, useEffect, useState } from 'react';
import { MIN_STAKE_AMOUNT } from '../config/chain';
import { useToken } from '../hooks/useToken';

// Types
export interface BalanceInfo {
  solBalance: number;
  tokenBalance: number | null;
}

export interface Match {
  id: string;
  gameType: string;
  player1: PublicKey;
  player2: PublicKey | null;
  stake: number;
  startTime: number;
  status: 'waiting' | 'playing' | 'completed';
  winner: PublicKey | null;
}

// Token mint address from environment variables
export const TEST_MINT_ADDRESS = process.env.REACT_APP_TOKEN_MINT_ADDRESS || '';

// Balance hook
export const useBalance = () => {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const { balance: tokenBalance, isLoading: tokenLoading } = useToken();
  const [balance, setBalance] = useState<BalanceInfo>({ solBalance: 0, tokenBalance: null });
  const [loading, setLoading] = useState(true);

  const refreshBalance = useCallback(async () => {
    if (!publicKey) return;

    try {
      setLoading(true);
      
      // Get SOL balance
      const solBalance = await connection.getBalance(publicKey);
      
      // Get token balance from useToken hook
      setBalance({
        solBalance: solBalance / 1000000000, // Convert lamports to SOL
        tokenBalance: tokenBalance || 0
      });
    } catch (error) {
      console.error('Error fetching balance:', error);
      // Even if there's an error, set fallback balance
      setBalance({
        solBalance: 0,
        tokenBalance: tokenBalance || 0
      });
    } finally {
      setLoading(false);
    }
  }, [connection, publicKey, tokenBalance]);

  useEffect(() => {
    refreshBalance();
    
    // Set up balance subscription
    if (publicKey) {
      const subscriptionId = connection.onAccountChange(publicKey, (accountInfo) => {
        setBalance(prev => ({
          ...prev,
          solBalance: accountInfo.lamports / 1000000000 // Convert lamports to SOL
        }));
      });
      
      return () => {
        connection.removeAccountChangeListener(subscriptionId);
      };
    }
  }, [publicKey, connection, refreshBalance]);

  return { balance, loading: loading || tokenLoading, refreshBalance };
};

// Matchmaking hook
export const useMatchmaking = () => {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const { balance: tokenBalance, isLoading: tokenLoading, escrowTokens } = useToken();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);

  // Create a new match with escrow
  const createMatch = useCallback(async (gameType: string, stake: number) => {
    if (!publicKey) throw new Error('Wallet not connected');
    
    // Validate minimum stake
    const minStake = Number(MIN_STAKE_AMOUNT);
    if (stake < minStake) {
      throw new Error(`Minimum stake is ${minStake} TEST tokens`);
    }
    
    // Check if user has sufficient balance
    if (tokenBalance < stake) {
      throw new Error(`Insufficient TEST token balance. You need ${stake} TEST tokens but only have ${tokenBalance || 0} TEST tokens.`);
    }
    
    try {
      // Escrow the stake amount
      // In a real implementation, you would:
      // 1. Create a transaction to call the program's create_match instruction
      // 2. Escrow the stake amount in the smart contract
      // 3. Send the transaction
      // 4. Return the match ID
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simulate escrowing tokens
      console.log(`Escrowing ${stake} TEST tokens for match creation`);
      
      // Simulate creating a match object
      const newMatch: Match = {
        id: 'match-' + Date.now(),
        gameType,
        player1: publicKey,
        player2: null,
        stake,
        startTime: Date.now(),
        status: 'waiting',
        winner: null
      };
      
      setActiveMatch(newMatch);
      return { matchId: newMatch.id, match: newMatch };
    } catch (error) {
      console.error('Error creating match:', error);
      throw error;
    }
  }, [publicKey, tokenBalance]);

  // Join an existing match with escrow
  const joinMatch = useCallback(async (matchId: string, stake: number) => {
    if (!publicKey) throw new Error('Wallet not connected');
    
    // Check if user has sufficient balance
    if (tokenBalance < stake) {
      throw new Error(`Insufficient TEST token balance. You need ${stake} TEST tokens but only have ${tokenBalance || 0} TEST tokens.`);
    }
    
    try {
      // Escrow the stake amount
      // In a real implementation, you would:
      // 1. Verify the match exists and has the same stake amount
      // 2. Create a transaction to call the program's join_match instruction
      // 3. Escrow the stake amount in the smart contract
      // 4. Send the transaction
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simulate escrowing tokens
      console.log(`Escrowing ${stake} TEST tokens for match joining`);
      
      // Simulate joining a match
      const joinedMatch: Match = {
        id: matchId,
        gameType: 'luck_arena', // This would come from the actual match
        player1: new PublicKey('Player11111111111111111111111111111111'),
        player2: publicKey,
        stake,
        startTime: Date.now(),
        status: 'playing',
        winner: null
      };
      
      setActiveMatch(joinedMatch);
      return { success: true, match: joinedMatch };
    } catch (error) {
      console.error('Error joining match:', error);
      throw error;
    }
  }, [publicKey, tokenBalance]);

  // Confirm match start (both players must confirm)
  const confirmMatch = useCallback(async (matchId: string) => {
    if (!publicKey) throw new Error('Wallet not connected');
    
    try {
      // In a real implementation, you would:
      // 1. Create a transaction to call the program's confirm_match instruction
      // 2. Send the transaction
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update the active match status
      if (activeMatch && activeMatch.id === matchId) {
        const confirmedMatch = {
          ...activeMatch,
          status: 'playing'
        };
        setActiveMatch(confirmedMatch);
        return { success: true, match: confirmedMatch };
      }
      
      return { success: true };
    } catch (error) {
      console.error('Error confirming match:', error);
      throw error;
    }
  }, [publicKey, activeMatch]);

  // Search for matches with similar stakes (±0.1 SOL tolerance)
  const findMatches = useCallback(async (gameType: string, stake: number) => {
    try {
      // In a real implementation, you would:
      // 1. Query the program accounts to find waiting matches
      // 2. Filter for matches with the same game type
      // 3. Filter for matches with similar stake amounts (±0.1 SOL tolerance)
      // 4. Return matching matches
      
      // For now, we'll simulate this with a timeout and mock data
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock matching logic - 30% chance of finding a match
      if (Math.random() < 0.3) {
        const mockMatch: Match = {
          id: 'match-' + Date.now(),
          gameType,
          player1: new PublicKey('Opponent11111111111111111111111111111'),
          player2: null,
          stake: stake + (Math.random() * 0.2 - 0.1), // ±0.1 SOL variation
          startTime: Date.now(),
          status: 'waiting',
          winner: null
        };
        return [mockMatch];
      }
      
      return [];
    } catch (error) {
      console.error('Error finding matches:', error);
      throw error;
    }
  }, []);

  // Start a match (after both players confirm)
  const startMatch = useCallback(async (matchId: string) => {
    if (!publicKey) throw new Error('Wallet not connected');
    
    try {
      // In a real implementation, you would:
      // 1. Create a transaction to call the program's start_match instruction
      // 2. Send the transaction
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    } catch (error) {
      console.error('Error starting match:', error);
      throw error;
    }
  }, [publicKey]);

  // Record an event/round in a match
  const recordEvent = useCallback(async (matchId: string, eventData: any) => {
    if (!publicKey) throw new Error('Wallet not connected');
    
    try {
      // In a real implementation, you would:
      // 1. Create a transaction to call the program's record_event instruction
      // 2. Send the transaction
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 500));
      return { success: true };
    } catch (error) {
      console.error('Error recording event:', error);
      throw error;
    }
  }, [publicKey]);

  // Finalize a match and distribute winnings
  const finalizeMatch = useCallback(async (matchId: string, winner: PublicKey) => {
    if (!publicKey) throw new Error('Wallet not connected');
    
    try {
      // In a real implementation, you would:
      // 1. Create a transaction to call the program's finalize_match instruction
      // 2. Distribute the pooled stake to the winner
      // 3. Send the transaction
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 1500));
      return { success: true };
    } catch (error) {
      console.error('Error finalizing match:', error);
      throw error;
    }
  }, [publicKey]);

  // Fetch matches for spectating
  const fetchSpectateMatches = useCallback(async () => {
    try {
      setLoading(true);
      
      // In a real implementation, you would:
      // 1. Query the program accounts to find matches
      // 2. Filter for matches with sufficient stake
      // 3. Set the matches state
      
      // For now, we'll simulate this with mock data and a timeout
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMatches([
        {
          id: 'mock-1',
          gameType: 'luck_arena',
          player1: new PublicKey('Player11111111111111111111111111111111'),
          player2: new PublicKey('Player22222222222222222222222222222222'),
          stake: 0.5,
          startTime: Date.now() - 300000, // 5 minutes ago
          status: 'playing',
          winner: null
        },
        {
          id: 'mock-2',
          gameType: 'rock_paper_scissors',
          player1: new PublicKey('Player33333333333333333333333333333333'),
          player2: null,
          stake: 0.25,
          startTime: Date.now() - 600000, // 10 minutes ago
          status: 'waiting',
          winner: null
        },
        {
          id: 'mock-3',
          gameType: 'snake',
          player1: new PublicKey('Player44444444444444444444444444444444'),
          player2: new PublicKey('Player55555555555555555555555555555555'),
          stake: 1.0,
          startTime: Date.now() - 120000, // 2 minutes ago
          status: 'playing',
          winner: null
        }
      ]);
    } catch (error) {
      console.error('Error fetching spectate matches:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSpectateMatches();
  }, [fetchSpectateMatches]);

  return {
    matches,
    loading,
    activeMatch,
    createMatch,
    joinMatch,
    confirmMatch,
    findMatches,
    startMatch,
    recordEvent,
    finalizeMatch,
    fetchSpectateMatches
  };
};

// Export program helpers
export const getProgram = (connection: Connection, wallet: any) => {
  // In a real implementation, you would initialize the program here
  // For now, we'll return a mock program
  return {
    programId: new PublicKey('Program11111111111111111111111111111111'),
    methods: {},
    accounts: {},
    rpc: {
      createMatch: async () => {},
      joinMatch: async () => {},
      confirmMatch: async () => {},
      startMatch: async () => {},
      recordEvent: async () => {},
      finalizeMatch: async () => {}
    }
  };
};