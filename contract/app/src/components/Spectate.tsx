import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';

interface SpectateMatch {
  id: string;
  gameType: string;
  player1: { name: string; avatar: string; wallet: string };
  player2: { name: string; avatar: string; wallet: string } | null;
  stake: number;
  startTime: number;
  status: 'waiting' | 'playing' | 'completed';
  winner: string | null;
  events: Array<{ time: number; description: string }>;
}

const Spectate: React.FC = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { connected } = useWallet();
  const [match, setMatch] = useState<SpectateMatch | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock match data
  useEffect(() => {
    // In a real implementation, you would fetch this from the blockchain
    const mockMatch: SpectateMatch = {
      id: matchId || 'mock-match-1',
      gameType: 'luck_arena',
      player1: {
        name: 'Ares4927',
        avatar: '🥷',
        wallet: 'ARES4927...abc1'
      },
      player2: {
        name: 'Zeus1834',
        avatar: '⚡',
        wallet: 'ZEUS1834...def2'
      },
      stake: 0.5,
      startTime: Date.now() - 300000, // Started 5 minutes ago
      status: 'playing',
      winner: null,
      events: [
        { time: 0, description: 'Match started' },
        { time: 30, description: 'Player 1 won round 1' },
        { time: 60, description: 'Player 2 won round 2' },
        { time: 90, description: 'Player 1 won round 3' },
        { time: 120, description: 'Player 2 won round 4' },
        { time: 150, description: 'Player 1 won round 5' }
      ]
    };

    setTimeout(() => {
      setMatch(mockMatch);
      setLoading(false);
    }, 1000);
  }, [matchId]);

  // Map game types to display names and icons
  const gameTypeInfo = (gameType: string) => {
    switch (gameType) {
      case 'luck_arena': return { name: 'Luck Arena', icon: '🎲' };
      case 'rock_paper_scissors': return { name: 'RPS', icon: '✊' };
      case 'grab_and_go': return { name: 'Grab & Go', icon: '🎯' };
      case 'snake': return { name: 'Snake', icon: '🐍' };
      case 'fruit_slice': return { name: 'Fruit Slice', icon: '🔪' };
      default: return { name: gameType, icon: '🎮' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-xl text-gray-300">Loading match details...</p>
        </div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">🔎</div>
          <h2 className="text-3xl font-bold text-white mb-2">Match Not Found</h2>
          <p className="text-gray-400 mb-6">The match you're looking for doesn't exist or has ended.</p>
          <button
            onClick={() => navigate('/home')}
            className="bg-green-700 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const gameInfo = gameTypeInfo(match.gameType);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-green-700">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-yellow-400">👁️ Spectating Match</h1>
            <button 
              onClick={() => navigate('/home')}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>

        {/* Match Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="md:col-span-2 bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center">
                <span className="text-4xl mr-3">{gameInfo.icon}</span>
                <div>
                  <h2 className="text-2xl font-bold text-white">{gameInfo.name}</h2>
                  <p className="text-gray-400">Match #{match.id.substring(0, 8)}...</p>
                </div>
              </div>
              <div className="bg-gray-700 px-4 py-2 rounded-lg">
                <span className="text-gray-400">Stake: </span>
                <span className="font-bold text-yellow-400">{match.stake} TEST</span>
              </div>
            </div>

            {/* Players */}
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center">
                <div className="text-4xl mr-4">{match.player1.avatar}</div>
                <div>
                  <h3 className="text-xl font-bold text-white">{match.player1.name}</h3>
                  <p className="text-gray-400 text-sm">{match.player1.wallet}</p>
                </div>
              </div>

              <div className="text-3xl font-bold text-gray-500">VS</div>

              <div className="flex items-center">
                {match.player2 ? (
                  <>
                    <div className="text-4xl mr-4">{match.player2.avatar}</div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{match.player2.name}</h3>
                      <p className="text-gray-400 text-sm">{match.player2.wallet}</p>
                    </div>
                  </>
                ) : (
                  <div className="text-center">
                    <div className="text-4xl mb-2">❓</div>
                    <p className="text-gray-500 italic">Waiting for opponent</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Match Status */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4">Match Status</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-400">Status:</span>
                <span className={`font-bold ${
                  match.status === 'playing' ? 'text-green-400' : 
                  match.status === 'waiting' ? 'text-yellow-400' : 'text-gray-400'
                }`}>
                  {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Started:</span>
                <span className="font-bold text-white">
                  {new Date(match.startTime).toLocaleTimeString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Duration:</span>
                <span className="font-bold text-white">
                  {Math.floor((Date.now() - match.startTime) / 60000)}m
                </span>
              </div>
              {match.winner && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Winner:</span>
                  <span className="font-bold text-yellow-400">{match.winner}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Game Visualization */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-6">
          <h3 className="text-xl font-bold text-white mb-4">Live Game Feed</h3>
          <div className="bg-gray-900 rounded-lg p-4 h-64 flex items-center justify-center">
            <div className="text-center">
              <div className="text-5xl mb-4 animate-pulse">🎮</div>
              <p className="text-gray-400 text-lg">
                {gameInfo.name} visualization would appear here
              </p>
              <p className="text-gray-500 text-sm mt-2">
                Real-time game events will be displayed as they happen
              </p>
            </div>
          </div>
        </div>

        {/* Event Timeline */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-xl font-bold text-white mb-4">Event Timeline</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
            {match.events.map((event, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center p-3 bg-gray-700 rounded-lg"
              >
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <div className="flex-grow">
                  <p className="font-medium text-white">{event.description}</p>
                </div>
                <div className="text-sm text-gray-500">
                  {Math.floor(event.time / 60)}:{String(event.time % 60).padStart(2, '0')}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Spectate;