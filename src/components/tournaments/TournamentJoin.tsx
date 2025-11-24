import React, { useState } from 'react';
import { useAnchor } from '../../utils/anchor';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useTokenBalance } from '../../utils/token';
import { useTournament } from '../../../contract/app/src/hooks/useTournament';

interface Tournament {
  id: string;
  name: string;
  stake: number;
  participants: number;
  maxParticipants: number;
  status: 'open' | 'in-progress' | 'completed';
}

const TournamentJoin: React.FC = () => {
  const { program, publicKey } = useAnchor();
  const { joinTournament, isTournamentProcessing, tournamentError } = useTournament();
  const [tournamentCode, setTournamentCode] = useState<string>('');
  const [tournaments, setTournaments] = useState<Tournament[]>([
    // Sample data for demonstration
    { id: '1', name: 'Weekly Championship', stake: 10, participants: 4, maxParticipants: 8, status: 'open' },
    { id: '2', name: 'Newcomer Tournament', stake: 5, participants: 2, maxParticipants: 4, status: 'open' },
    { id: '3', name: 'Pro League', stake: 50, participants: 7, maxParticipants: 8, status: 'open' },
  ]);
  
  // Get token balance
  const { balance: tokenBalance, loading: tokenLoading } = useTokenBalance(
    process.env.REACT_APP_TOKEN_MINT_ADDRESS || ''
  );

  const handleJoinTournament = async (tournament: Tournament) => {
    if (!publicKey) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (tournament.status !== 'open') {
      toast.error('This tournament is not accepting new participants');
      return;
    }

    if (tournament.participants >= tournament.maxParticipants) {
      toast.error('⚠️ Tournament is full. Please join another one.');
      return;
    }

    // Enforce minimum stake of 0.05 TEST for all tournaments
    if (tournament.stake < 0.05) {
      toast.error('Minimum stake is 0.05 TEST. Please increase your stake to play.');
      return;
    }

    // Check if user has enough tokens
    if (tournament.stake > tokenBalance) {
      toast.error(`❌ Insufficient stake balance. You need at least ${tournament.stake} tokens to join this tournament.`);
      return;
    }

    try {
      // Call the smart contract function with capacity validation
      // Calculate total staked amount for this tournament
      const totalStakedAmount = tournament.stake * tournament.maxParticipants;
      
      const result = await joinTournament(
        tournament.id,
        tournament.stake,
        tournament.participants,
        tournament.maxParticipants,
        totalStakedAmount
      );
      
      if (result) {
        toast.success(`Successfully joined ${tournament.name}!`);
      } else if (tournamentError) {
        // Handle specific error codes from smart contract
        if (tournamentError.includes('insufficient balance')) {
          toast.error(`❌ Insufficient stake balance. You need at least ${tournament.stake} tokens to join this tournament.`);
        } else if (tournamentError.includes('tournament full')) {
          toast.error('⚠️ Tournament is full. Please join another one.');
        } else if (tournamentError.includes('Minimum stake is 0.05 TEST')) {
          toast.error('Minimum stake is 0.05 TEST. Please increase your stake to play.');
        } else {
          toast.error('Failed to join tournament');
        }
      }
    } catch (error: any) {
      console.error('Error joining tournament:', error);
      toast.error('Failed to join tournament');
    }
  };

  const handleJoinByCode = async () => {
    if (!publicKey) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!tournamentCode) {
      toast.error('Please enter a tournament code');
      return;
    }

    // Find tournament by code
    const tournament = tournaments.find(t => t.id === tournamentCode);
    if (!tournament) {
      toast.error('Tournament not found');
      return;
    }

    if (tournament.status !== 'open') {
      toast.error('This tournament is not accepting new participants');
      return;
    }

    if (tournament.participants >= tournament.maxParticipants) {
      toast.error('⚠️ Tournament is full. Please join another one.');
      return;
    }

    // Enforce minimum stake of 0.05 TEST for all tournaments
    if (tournament.stake < 0.05) {
      toast.error('Minimum stake is 0.05 TEST. Please increase your stake to play.');
      return;
    }

    // Check if user has enough tokens
    if (tournament.stake > tokenBalance) {
      toast.error(`❌ Insufficient stake balance. You need at least ${tournament.stake} tokens to join this tournament.`);
      return;
    }

    try {
      // Call the smart contract function with capacity validation
      // Calculate total staked amount for this tournament
      const totalStakedAmount = tournament.stake * tournament.maxParticipants;
      
      const result = await joinTournament(
        tournament.id,
        tournament.stake,
        tournament.participants,
        tournament.maxParticipants,
        totalStakedAmount
      );
      
      if (result) {
        toast.success(`Successfully joined ${tournament.name}!`);
      } else if (tournamentError) {
        // Handle specific error codes from smart contract
        if (tournamentError.includes('insufficient balance')) {
          toast.error(`❌ Insufficient stake balance. You need at least ${tournament.stake} tokens to join this tournament.`);
        } else if (tournamentError.includes('tournament full')) {
          toast.error('⚠️ Tournament is full. Please join another one.');
        } else if (tournamentError.includes('Minimum stake is 0.05 TEST')) {
          toast.error('Minimum stake is 0.05 TEST. Please increase your stake to play.');
        } else {
          toast.error('Failed to join tournament');
        }
      }
    } catch (error: any) {
      console.error('Error joining tournament:', error);
      toast.error('Failed to join tournament');
    }
  };

  return (
    <div className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800 shadow-lg">
      <h2 className="text-3xl font-bold text-yellow-400 mb-6 flex items-center">
        <span>🏆 Join Tournament</span>
      </h2>
      
      <div className="space-y-6">
        {/* Join by Code */}
        <div className="bg-gray-800 rounded-lg p-4 border border-green-700">
          <h3 className="text-xl font-bold text-green-300 mb-3">Join by Tournament Code</h3>
          <div className="flex space-x-2">
            <input
              type="text"
              value={tournamentCode}
              onChange={(e) => setTournamentCode(e.target.value)}
              className="flex-1 bg-gray-700 border border-green-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Enter tournament code"
            />
            <button
              onClick={handleJoinByCode}
              disabled={isTournamentProcessing}
              className="bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-500 hover:to-purple-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isTournamentProcessing ? 'Joining...' : 'Join'}
            </button>
          </div>
        </div>
        
        {/* Available Tournaments */}
        <div>
          <h3 className="text-xl font-bold text-green-300 mb-3">Available Tournaments</h3>
          <div className="space-y-3">
            {tournaments.map((tournament) => (
              <div 
                key={tournament.id} 
                className="bg-gray-800 rounded-lg p-4 border border-green-700 hover:border-yellow-400 transition-all"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-white">{tournament.name}</h4>
                    <div className="flex space-x-4 mt-1">
                      <span className="text-gray-400 text-sm">
                        Stake: <span className="text-yellow-400 font-bold">{tournament.stake} TEST</span>
                      </span>
                      <span className="text-gray-400 text-sm">
                        Participants: <span className="text-green-400 font-bold">{tournament.participants}/{tournament.maxParticipants}</span>
                      </span>
                      <span className={`text-sm font-bold ${
                        tournament.status === 'open' ? 'text-green-400' : 
                        tournament.status === 'in-progress' ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {tournament.status === 'open' ? 'Open' : 
                         tournament.status === 'in-progress' ? 'In Progress' : 'Completed'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleJoinTournament(tournament)}
                    disabled={isTournamentProcessing || tournament.status !== 'open' || tournament.participants >= tournament.maxParticipants || tournament.stake > tokenBalance}
                    className={`px-4 py-2 rounded-lg font-bold transition duration-300 ease-in-out transform hover:scale-105 ${
                      tournament.status !== 'open' || tournament.participants >= tournament.maxParticipants || tournament.stake > tokenBalance
                        ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white'
                    }`}
                  >
                    {isTournamentProcessing ? 'Joining...' : 'Join'}
                  </button>
                </div>
                <div className="mt-2 text-sm text-gray-400">
                  Your balance: {tokenLoading ? 'Loading...' : `${tokenBalance.toFixed(2)} TEST`}
                </div>
                {(tournament.stake > tokenBalance || tournament.participants >= tournament.maxParticipants) && (
                  <div className="mt-1 text-sm text-red-400">
                    {tournament.stake > tokenBalance 
                      ? `❌ Insufficient stake balance. You need at least ${tournament.stake} tokens to join this tournament.` 
                      : '⚠️ Tournament is full. Please join another one.'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <ToastContainer />
    </div>
  );
};

export default TournamentJoin;