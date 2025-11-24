import { useState, useEffect, useCallback } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';

interface Tournament {
  id: string;
  code: string;
  name: string;
  gameType: string;
  stake: number;
  participants: string[];
  maxParticipants: number;
  status: 'waiting' | 'active' | 'completed';
  prizePool: number;
  startTime: number;
  endTime: number;
}

interface UseTournamentsReturn {
  tournaments: Tournament[];
  loading: boolean;
  createTournament: (data: {
    stake: number;
    competitors: number;
    participate: boolean;
  }) => Promise<{ success: boolean; code?: string; error?: string }>;
  joinTournament: (data: {
    code: string;
    stake: number;
  }) => Promise<{ success: boolean; error?: string }>;
  spectateTournament: (tournamentId: string) => void;
  refreshTournaments: () => void;
}

const useTournaments = (): UseTournamentsReturn => {
  const { publicKey } = useWallet();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock tournament data
  useEffect(() => {
    const fetchTournaments = async () => {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock tournament data
      const mockTournaments: Tournament[] = [
        {
          id: '1',
          code: 'TOUR123',
          name: 'Weekend Warriors',
          gameType: 'luck_arena',
          stake: 0.25,
          participants: ['player1', 'player2', 'player3', 'player4', 'player5', 'player6'],
          maxParticipants: 8,
          status: 'waiting',
          prizePool: 2.0,
          startTime: Date.now() + 3600000, // 1 hour from now
          endTime: Date.now() + 7200000 // 2 hours from now
        },
        {
          id: '2',
          code: 'SNAKE456',
          name: 'Snake Masters',
          gameType: 'snake',
          stake: 0.5,
          participants: ['player1', 'player2'],
          maxParticipants: 4,
          status: 'waiting',
          prizePool: 2.0,
          startTime: Date.now() + 7200000, // 2 hours from now
          endTime: Date.now() + 10800000 // 3 hours from now
        },
        {
          id: '3',
          code: 'FRUIT789',
          name: 'Fruit Slasher',
          gameType: 'fruit_slice',
          stake: 0.1,
          participants: ['player1', 'player2', 'player3'],
          maxParticipants: 8,
          status: 'active',
          prizePool: 0.8,
          startTime: Date.now() - 1800000, // 30 minutes ago
          endTime: Date.now() + 1800000 // 30 minutes from now
        }
      ];
      
      setTournaments(mockTournaments);
      setLoading(false);
    };

    fetchTournaments();
  }, []);

  const createTournament = useCallback(async (data: {
    stake: number;
    competitors: number;
    participate: boolean;
  }) => {
    if (!publicKey) {
      return { success: false, error: 'Please connect your wallet first' };
    }
    
    try {
      // In a real implementation, this would:
      // 1. Create a tournament contract on-chain
      // 2. Escrow the stake amount
      // 3. Generate a unique tournament code
      // 4. Save metadata on-chain
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Generate a mock tournament code
      const code = `TOUR${Math.floor(1000 + Math.random() * 9000)}`;
      
      // Add to local state
      const newTournament: Tournament = {
        id: `tour-${Date.now()}`,
        code,
        name: data.participate ? 'My Tournament' : 'Hosted Tournament',
        gameType: 'luck_arena',
        stake: data.stake,
        participants: data.participate ? [publicKey.toBase58()] : [],
        maxParticipants: data.competitors,
        status: 'waiting',
        prizePool: data.stake * data.competitors,
        startTime: Date.now() + 3600000, // 1 hour from now
        endTime: Date.now() + 7200000 // 2 hours from now
      };
      
      setTournaments(prev => [newTournament, ...prev]);
      
      return { success: true, code };
    } catch (error) {
      console.error('Error creating tournament:', error);
      return { success: false, error: 'Failed to create tournament' };
    }
  }, [publicKey]);

  const joinTournament = useCallback(async (data: {
    code: string;
    stake: number;
  }) => {
    if (!publicKey) {
      return { success: false, error: 'Please connect your wallet first' };
    }
    
    try {
      // In a real implementation, this would:
      // 1. Verify the tournament code exists on-chain
      // 2. Check if the stake amount matches
      // 3. Escrow the stake amount
      // 4. Add user to participants list
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Find tournament by code
      const tournament = tournaments.find(t => t.code === data.code);
      if (!tournament) {
        return { success: false, error: 'Tournament not found' };
      }
      
      if (tournament.stake !== data.stake) {
        return { success: false, error: 'Stake amount does not match tournament requirements' };
      }
      
      if (tournament.participants.length >= tournament.maxParticipants) {
        return { success: false, error: 'Tournament is full' };
      }
      
      // Update local state
      setTournaments(prev => 
        prev.map(t => 
          t.id === tournament.id 
            ? { 
                ...t, 
                participants: [...t.participants, publicKey.toBase58()],
                prizePool: t.prizePool + data.stake
              } 
            : t
        )
      );
      
      return { success: true };
    } catch (error) {
      console.error('Error joining tournament:', error);
      return { success: false, error: 'Failed to join tournament' };
    }
  }, [publicKey, tournaments]);

  const spectateTournament = useCallback((tournamentId: string) => {
    // In a real implementation, this would:
    // 1. Navigate to the tournament spectate page
    // 2. Subscribe to tournament updates
    console.log(`Spectating tournament ${tournamentId}`);
  }, []);

  const refreshTournaments = useCallback(() => {
    // In a real implementation, this would:
    // 1. Re-fetch tournament data from the blockchain
    // 2. Update local state
    console.log('Refreshing tournaments');
  }, []);

  return {
    tournaments,
    loading,
    createTournament,
    joinTournament,
    spectateTournament,
    refreshTournaments
  };
};

export default useTournaments;