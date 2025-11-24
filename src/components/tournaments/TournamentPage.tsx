import React, { useState } from 'react';
import TournamentCreation from './TournamentCreation';
import TournamentBracket from './TournamentBracket';
import TournamentJoin from './TournamentJoin';
import { Link, useNavigate } from 'react-router-dom';
import { useAnchor } from '../../utils/anchor';
import { toast, ToastContainer } from 'react-toastify';
import { useTokenBalance } from '../../utils/token';

interface Tournament {
  id: string;
  name: string;
  description: string;
  rules: string;
  stake: number;
  participants: number;
  maxParticipants: number;
  prizePool: number;
  status: 'open' | 'in-progress' | 'completed';
  entryDeadline: string;
}

const TournamentPage: React.FC = () => {
  const { publicKey } = useAnchor();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'details' | 'bracket'>('details');
  const [matches, setMatches] = useState([
    // Sample data for demonstration
    { id: '1', player1: 'Player A', player2: 'Player B', winner: 'Player A', round: 0 },
    { id: '2', player1: 'Player C', player2: 'Player D', winner: null, round: 0 },
    { id: '3', player1: 'Player A', player2: 'Player C', winner: null, round: 1 },
  ]);
  
  // Get token balance
  const { balance: tokenBalance, loading: tokenLoading } = useTokenBalance(
    process.env.REACT_APP_TOKEN_MINT_ADDRESS || ''
  );
  
  // Sample tournament data
  const tournament: Tournament = {
    id: 'TOURNAMENT123',
    name: 'Weekly Championship',
    description: 'The ultimate weekly tournament for skilled players',
    rules: 'Best of 3 matches, single elimination bracket',
    stake: 10,
    participants: 4,
    maxParticipants: 8,
    prizePool: 80,
    status: 'open',
    entryDeadline: '2023-12-31'
  };

  const handleJoinTournament = async () => {
    if (!publicKey) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (tournament.status !== 'open') {
      toast.error('This tournament is not accepting new participants');
      return;
    }

    if (tournament.participants >= tournament.maxParticipants) {
      toast.error('This tournament is full.');
      return;
    }

    if (tournament.stake > tokenBalance) {
      toast.error('Insufficient stake amount to join this tournament.');
      return;
    }

    // In a real implementation, you would call the smart contract function here
    // For now, we'll just simulate the process
    try {
      // Simulate token transfer for staking
      console.log(`Staking ${tournament.stake} TEST tokens for tournament entry`);
      toast.success('You have successfully joined the tournament!');
      
      // Update tournament state to reflect new participant
      // In a real app, this would come from the smart contract
    } catch (error) {
      console.error('Error joining tournament:', error);
      toast.error('Failed to join tournament');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-black text-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8 text-yellow-400">
          ⚔️ {tournament.name} ⚔️
        </h1>
        
        {/* Join Tournament Button */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800 shadow-lg">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-yellow-400">Join Tournament</h2>
                <p className="text-gray-300">
                  Stake: <span className="text-yellow-400 font-bold">{tournament.stake} TEST</span>
                </p>
              </div>
              <button
                onClick={handleJoinTournament}
                disabled={tournament.status !== 'open' || tournament.participants >= tournament.maxParticipants || tournament.stake > tokenBalance}
                className={`px-6 py-3 rounded-lg font-bold text-lg transition duration-300 ease-in-out transform hover:scale-105 ${
                  tournament.status !== 'open' || tournament.participants >= tournament.maxParticipants || tournament.stake > tokenBalance
                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white'
                }`}
              >
                Join Tournament
              </button>
            </div>
            
            {/* Error messages */}
            {(tournament.stake > tokenBalance || tournament.participants >= tournament.maxParticipants) && (
              <div className="mt-4 text-sm text-red-400">
                {tournament.stake > tokenBalance 
                  ? 'Insufficient stake amount to join this tournament.' 
                  : 'This tournament is full.'}
              </div>
            )}
          </div>
        </div>
        
        {/* Tournament Details */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800 shadow-lg">
            <h2 className="text-3xl font-bold text-yellow-400 mb-6">Tournament Details</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-800 rounded-lg p-4 border border-green-700">
                <h3 className="text-xl font-bold text-green-300 mb-3">Basic Information</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Name:</span>
                    <span className="text-white font-medium">{tournament.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Status:</span>
                    <span className={`font-bold ${
                      tournament.status === 'open' ? 'text-green-400' : 
                      tournament.status === 'in-progress' ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {tournament.status === 'open' ? 'Open' : 
                       tournament.status === 'in-progress' ? 'In Progress' : 'Completed'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Entry Deadline:</span>
                    <span className="text-white font-medium">{tournament.entryDeadline}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-800 rounded-lg p-4 border border-green-700">
                <h3 className="text-xl font-bold text-green-300 mb-3">Stakes & Rewards</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Stake Amount:</span>
                    <span className="text-yellow-400 font-bold">{tournament.stake} TEST</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Prize Pool:</span>
                    <span className="text-yellow-400 font-bold">{tournament.prizePool} TEST</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Participants:</span>
                    <span className="text-white font-medium">{tournament.participants}/{tournament.maxParticipants}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-800 rounded-lg p-4 border border-green-700 md:col-span-2">
                <h3 className="text-xl font-bold text-green-300 mb-3">Description</h3>
                <p className="text-gray-300">{tournament.description}</p>
              </div>
              
              <div className="bg-gray-800 rounded-lg p-4 border border-green-700 md:col-span-2">
                <h3 className="text-xl font-bold text-green-300 mb-3">Rules</h3>
                <p className="text-gray-300">{tournament.rules}</p>
              </div>
              
              <div className="bg-gray-800 rounded-lg p-4 border border-green-700 md:col-span-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-green-300">Tournament Code</h3>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(tournament.id);
                      toast.success('Tournament code copied to clipboard!');
                    }}
                    className="bg-green-700 hover:bg-green-600 text-white px-3 py-1 rounded-lg flex items-center transition duration-300 text-sm"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                      <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                    </svg>
                    Copy Code
                  </button>
                </div>
                <p className="text-2xl font-bold text-yellow-400 mt-2">{tournament.id}</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex rounded-md shadow-sm" role="group">
            <button
              type="button"
              onClick={() => setActiveTab('details')}
              className={`px-6 py-3 text-lg font-medium rounded-l-lg ${
                activeTab === 'details'
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bracket')}
              className={`px-6 py-3 text-lg font-medium rounded-r-lg ${
                activeTab === 'bracket'
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              View Bracket
            </button>
          </div>
        </div>
        
        {/* Tab Content */}
        <div className="max-w-4xl mx-auto">
          {activeTab === 'bracket' && <TournamentBracket matches={matches} />}
        </div>
        
        <ToastContainer />
      </div>
    </div>
  );
};

export default TournamentPage;