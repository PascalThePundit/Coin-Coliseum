import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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

const SpectateList: React.FC = () => {
  const [matches, setMatches] = useState<SpectateMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  // Mock match data
  useEffect(() => {
    // In a real implementation, this would come from the blockchain or API
    const mockMatches: SpectateMatch[] = [
      {
        id: '1',
        gameType: 'luck_arena',
        player1: { name: 'Ares4927', avatar: '🥷', wallet: 'ARES4927...' },
        player2: { name: 'Zeus1834', avatar: '⚡', wallet: 'ZEUS1834...' },
        stake: 0.5,
        startTime: Date.now() - 300000, // 5 minutes ago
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
      },
      {
        id: '2',
        gameType: 'rock_paper_scissors',
        player1: { name: 'Hera7391', avatar: '👑', wallet: 'HERA7391...' },
        player2: null,
        stake: 0.25,
        startTime: Date.now() - 600000, // 10 minutes ago
        status: 'waiting',
        winner: null,
        events: [
          { time: 0, description: 'Match created' }
        ]
      },
      {
        id: '3',
        gameType: 'grab_and_go',
        player1: { name: 'Apollo2847', avatar: '☀️', wallet: 'APOL2847...' },
        player2: { name: 'Artemis9103', avatar: '🏹', wallet: 'ARTM9103...' },
        stake: 1.0,
        startTime: Date.now() - 120000, // 2 minutes ago
        status: 'playing',
        winner: null,
        events: [
          { time: 0, description: 'Match started' },
          { time: 30, description: 'Player 1 collected coin (+2)' },
          { time: 45, description: 'Player 2 collected coin (+2)' },
          { time: 60, description: 'Player 1 collected bomb (-1)' },
          { time: 75, description: 'Player 2 collected coin (+2)' },
          { time: 90, description: 'Player 1 collected coin (+2)' }
        ]
      },
      {
        id: '4',
        gameType: 'snake',
        player1: { name: 'Poseidon5729', avatar: '🌊', wallet: 'POSE5729...' },
        player2: { name: 'Athena3847', avatar: '🦉', wallet: 'ATHN3847...' },
        stake: 0.75,
        startTime: Date.now() - 1800000, // 30 minutes ago
        status: 'completed',
        winner: 'Athena3847',
        events: [
          { time: 0, description: 'Match started' },
          { time: 120, description: 'Player 1 ate SOL (+1)' },
          { time: 240, description: 'Player 2 ate SOL (+1)' },
          { time: 360, description: 'Player 1 ate SOL (+1)' },
          { time: 480, description: 'Player 2 ate SOL (+1)' },
          { time: 600, description: 'Player 1 died (hit wall)' },
          { time: 601, description: 'Player 2 wins!' }
        ]
      },
      {
        id: '5',
        gameType: 'fruit_slice',
        player1: { name: 'Hermes1938', avatar: '🦅', wallet: 'HRMS1938...' },
        player2: { name: 'Dionysus4829', avatar: '🍇', wallet: 'DION4829...' },
        stake: 0.1,
        startTime: Date.now() - 900000, // 15 minutes ago
        status: 'playing',
        winner: null,
        events: [
          { time: 0, description: 'Match started' },
          { time: 45, description: 'Player 1 sliced fruit (+1)' },
          { time: 90, description: 'Player 2 sliced bomb (-1)' },
          { time: 135, description: 'Player 1 sliced fruit (+1)' },
          { time: 180, description: 'Player 2 sliced fruit (+1)' },
          { time: 225, description: 'Player 1 sliced bomb (-1)' }
        ]
      }
    ];
    
    setTimeout(() => {
      setMatches(mockMatches);
      setLoading(false);
    }, 1000);
  }, []);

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

  // Filter matches based on status and search term
  const filteredMatches = matches.filter(match => {
    return filter === 'all' || match.status === filter;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (filteredMatches.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">No live battles currently. Check back later!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['all', 'waiting', 'playing', 'completed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg capitalize ${
              filter === status
                ? 'bg-green-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Matches grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredMatches.map((match, index) => {
          const gameInfo = gameTypeInfo(match.gameType);
          const elapsedMinutes = Math.floor((Date.now() - match.startTime) / 60000);
          
          return (
            <motion.div
              key={match.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5, scale: 1.02 }}
              className={`bg-gray-800 rounded-lg p-5 border transition-all ${
                match.status === 'playing'
                  ? 'border-green-500 shadow-lg shadow-green-500/20'
                  : match.status === 'waiting'
                  ? 'border-yellow-500 shadow-lg shadow-yellow-500/20'
                  : 'border-gray-600'
              }`}
            >
              <Link to={`/spectate/${match.id}`} className="block">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center">
                    <span className="text-3xl mr-3">{gameInfo.icon}</span>
                    <div>
                      <h3 className="text-xl font-bold text-white">{gameInfo.name}</h3>
                      <p className="text-gray-400 text-sm">{elapsedMinutes}m ago</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-yellow-400 font-bold">{match.stake} SOL</p>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-bold ${
                      match.status === 'playing' ? 'bg-green-900 text-green-300' :
                      match.status === 'waiting' ? 'bg-yellow-900 text-yellow-300' :
                      'bg-gray-700 text-gray-300'
                    }`}>
                      {match.status}
                    </span>
                  </div>
                </div>
                
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                      <span className="font-bold text-white">{match.player1.avatar}</span>
                    </div>
                    <div>
                      <p className="font-bold text-white truncate max-w-[80px]">{match.player1.name}</p>
                      <p className="text-gray-400 text-xs truncate max-w-[80px]">{match.player1.wallet}</p>
                    </div>
                  </div>
                  
                  <span className="text-gray-500 mx-2">VS</span>
                  
                  <div className="flex items-center">
                    {match.player2 ? (
                      <>
                        <div>
                          <p className="font-bold text-white truncate max-w-[80px] text-right">{match.player2.name}</p>
                          <p className="text-gray-400 text-xs truncate max-w-[80px] text-right">{match.player2.wallet}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center ml-3">
                          <span className="font-bold text-white">{match.player2.avatar}</span>
                        </div>
                      </>
                    ) : (
                      <span className="text-gray-500 italic">Waiting...</span>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex space-x-1">
                    {match.events.slice(-3).map((event, i) => (
                      <div key={i} className="w-2 h-2 bg-gray-600 rounded-full animate-pulse" style={{animationDelay: `${i * 0.2}s`}}></div>
                    ))}
                  </div>
                  <button className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-1 px-3 rounded-lg text-sm transition-colors">
                    Watch
                  </button>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default SpectateList;