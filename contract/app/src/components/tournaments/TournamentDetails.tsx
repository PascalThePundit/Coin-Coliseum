import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';
import TournamentBracket from './TournamentBracket';

interface Participant {
  id: string;
  name: string;
  wallet: string;
  avatar: string;
}

interface Tournament {
  id: string;
  name: string;
  code: string;
  stake: number;
  competitors: number;
  prizePool: number;
  status: 'waiting' | 'active' | 'completed';
  participants: Participant[];
  startTime: number;
  endTime: number;
}

const TournamentDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { publicKey } = useWallet();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [showCodeTooltip, setShowCodeTooltip] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  // Mock tournament data
  useEffect(() => {
    // In a real implementation, this would fetch from the blockchain
    const mockTournament: Tournament = {
      id: id || '1',
      name: 'Weekend Warriors',
      code: 'TOUR123ABC',
      stake: 0.25,
      competitors: 8,
      prizePool: 2.0,
      status: 'waiting',
      participants: [
        {
          id: '1',
          name: 'Ares4927',
          wallet: 'ARES4927...',
          avatar: '🥷'
        },
        {
          id: '2',
          name: 'Zeus1834',
          wallet: 'ZEUS1834...',
          avatar: '⚡'
        },
        {
          id: '3',
          name: 'Hera7391',
          wallet: 'HERA7391...',
          avatar: '👸'
        }
      ],
      startTime: Date.now() + 3600000, // 1 hour from now
      endTime: Date.now() + 7200000 // 2 hours from now
    };

    setTournament(mockTournament);
    setLoading(false);
  }, [id]);

  const handleCopyCode = async () => {
    if (!tournament) return;
    
    try {
      await navigator.clipboard.writeText(tournament.code);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'bg-yellow-900 text-yellow-300';
      case 'active': return 'bg-green-900 text-green-300';
      case 'completed': return 'bg-gray-700 text-gray-300';
      default: return 'bg-gray-700 text-gray-300';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'waiting': return 'Waiting for Players';
      case 'active': return 'In Progress';
      case 'completed': return 'Completed';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-xl text-gray-300">Loading tournament details...</p>
        </div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-white mb-2">Tournament Not Found</h2>
          <p className="text-gray-400 mb-6">The tournament you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/home')}
            className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-green-700">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-green-400">{tournament.name}</h1>
              <p className="text-gray-400">Tournament Details</p>
            </div>
            <button 
              onClick={() => navigate('/home')}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>

        {/* Tournament Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Main Info */}
          <div className="lg:col-span-2 bg-gray-800 rounded-lg p-5 border border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Tournament Code */}
              <div className="bg-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-bold text-white">Tournament Code</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(tournament.status)}`}>
                    {getStatusText(tournament.status)}
                  </span>
                </div>
                
                <div className="relative">
                  <div className="flex items-center justify-between bg-gray-600 rounded-lg p-3">
                    <span className="font-mono text-lg">{tournament.code}</span>
                    <button
                      onClick={() => setShowCodeTooltip(true)}
                      className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                  
                  {/* Copy Tooltip */}
                  {showCodeTooltip && (
                    <motion.div
                      className="absolute top-full mt-2 left-0 right-0 bg-gray-800 border border-green-500 rounded-lg p-3 shadow-lg z-10"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono">{tournament.code}</span>
                        <button
                          onClick={handleCopyCode}
                          className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded transition-colors ml-2"
                        >
                          {copySuccess ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                      <button
                        onClick={() => setShowCodeTooltip(false)}
                        className="absolute top-2 right-2 text-gray-400 hover:text-white"
                      >
                        ✕
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>
              
              {/* Prize Info */}
              <div className="bg-gray-700 rounded-lg p-4">
                <h3 className="text-lg font-bold text-white mb-3">Prize Pool</h3>
                <div className="space-y-3">
                  <span className="text-gray-400">Stake Amount:</span>
                    <span className="font-bold text-yellow-400">{tournament.stake} TEST</span>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Prize:</span>
                                          <span className="font-bold text-green-400">{tournament.prizePool} TEST</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Participants:</span>
                    <span className="font-bold">
                      {tournament.participants.length}/{tournament.competitors}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Participants */}
            <div className="mt-6">
              <h3 className="text-lg font-bold text-white mb-3">Participants</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {tournament.participants.map((participant, index) => (
                  <motion.div
                    key={participant.id}
                    className="bg-gray-600 rounded-lg p-3 flex items-center"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="text-2xl mr-3">{participant.avatar}</div>
                    <div>
                      <h4 className="font-bold text-white">{participant.name}</h4>
                      <p className="text-gray-400 text-sm truncate">{participant.wallet}</p>
                    </div>
                  </motion.div>
                ))}
                
                {/* Empty slots */}
                {Array.from({ length: tournament.competitors - tournament.participants.length }).map((_, index) => (
                  <div 
                    key={`empty-${index}`} 
                    className="bg-gray-700 bg-opacity-50 rounded-lg p-3 flex items-center border-2 border-dashed border-gray-600"
                  >
                    <div className="text-2xl mr-3">👤</div>
                    <div>
                      <h4 className="font-bold text-gray-500">Waiting for player</h4>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Tournament Info Sidebar */}
          <div className="bg-gray-800 rounded-lg p-5 border border-gray-700">
            <h3 className="text-lg font-bold text-white mb-4">Tournament Info</h3>
            <div className="space-y-4">
              <div>
                <p className="text-gray-400 text-sm">Status</p>
                <p className="font-bold">{getStatusText(tournament.status)}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Game Type</p>
                <p className="font-bold">Auto-Selected</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Start Time</p>
                <p className="font-bold">
                  {new Date(tournament.startTime).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">End Time</p>
                <p className="font-bold">
                  {new Date(tournament.endTime).toLocaleString()}
                </p>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-700">
              <h4 className="font-bold text-white mb-2">Tournament Rules</h4>
              <ul className="text-sm text-gray-300 space-y-2">
                <li>• Group stage with points system</li>
                <li>• Top 2 from each group advance</li>
                <li>• Sudden death for ties</li>
                <li>• Computer assigns games automatically</li>
                <li>• Winners receive prize pool distribution</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Tournament Bracket */}
        <div className="bg-gray-800 rounded-lg p-5 border border-gray-700">
          <h2 className="text-2xl font-bold text-white mb-4">Tournament Bracket</h2>
          <TournamentBracket 
            participants={tournament.participants.map(p => ({
              id: p.id,
              name: p.name,
              avatar: p.avatar,
              score: 0
            }))}
            onMatchComplete={(matchId, winnerId) => console.log('Match completed:', matchId, winnerId)}
          />
        </div>
      </div>
    </div>
  );
};

export default TournamentDetails;