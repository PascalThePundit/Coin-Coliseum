import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMatchmaking } from '../../utils/anchor';

interface MatchmakingProps {
  gameId: string;
  gameTitle: string;
  gameIcon: string;
  stake: number;
  onCancel: () => void;
  onMatchFound: (opponent: { id: string; name: string; avatar: string }) => void;
}

const Matchmaking: React.FC<MatchmakingProps> = ({ 
  gameId,
  gameTitle,
  gameIcon,
  stake, 
  onCancel,
  onMatchFound
}) => {
  const { findMatches } = useMatchmaking();
  const [searchTime, setSearchTime] = useState(0);
  const [status, setStatus] = useState<'searching' | 'found' | 'confirming'>('searching');
  const [opponent, setOpponent] = useState<{ id: string; name: string; avatar: string } | null>(null);
  const [foundMatch, setFoundMatch] = useState<any>(null);

  // Game information mapping
  const gameData: { [key: string]: { title: string; icon: string; color: string } } = {
    luck: {
      title: 'Luck Arena',
      icon: '🎲',
      color: 'from-purple-600 to-indigo-800'
    },
    rps: {
      title: 'Rock Paper Scissors',
      icon: '✊',
      color: 'from-red-600 to-orange-600'
    },
    grab: {
      title: 'Grab & Go',
      icon: '🎯',
      color: 'from-yellow-600 to-amber-800'
    },
    snake: {
      title: 'Sol-eating Snake',
      icon: '🐍',
      color: 'from-green-600 to-emerald-800'
    },
    fruit: {
      title: 'Fruit Slice',
      icon: '🔪',
      color: 'from-pink-600 to-rose-800'
    }
  };

  const gameInfo = gameData[gameId] || gameData.luck;

  // Real matchmaking process
  useEffect(() => {
    const timer = setInterval(() => {
      setSearchTime(prev => prev + 1);
    }, 1000);

    // Search for matches with ±0.1 SOL tolerance
    const searchForMatches = async () => {
      try {
        const matches = await findMatches(gameId, stake);
        if (matches.length > 0 && status === 'searching') {
          // Use the first match found
          const match = matches[0];
          setFoundMatch(match);
          
          // Mock opponent data (would come from the match in a real implementation)
          const mockOpponent = {
            id: `player-${Math.floor(Math.random() * 10000)}`,
            name: `Player${Math.floor(Math.random() * 1000)}`,
            avatar: ['🥷', '⚡', '👑', '☀️', '🏹', '🌊', '🦉', '🦅', '🍇', '🔥'][Math.floor(Math.random() * 10)]
          };
          setOpponent(mockOpponent);
          setStatus('found');
        }
      } catch (error) {
        console.error('Error searching for matches:', error);
      }
    };

    // Search for matches every 5 seconds while searching
    const searchInterval = setInterval(() => {
      if (status === 'searching') {
        searchForMatches();
      }
    }, 5000);

    // Initial search
    if (status === 'searching') {
      searchForMatches();
    }

    return () => {
      clearInterval(timer);
      clearInterval(searchInterval);
    };
  }, [status, gameId, stake, findMatches]);

  const handleConfirmMatch = () => {
    if (opponent && foundMatch) {
      setStatus('confirming');
      // Call onMatchFound with the real opponent data
      onMatchFound(opponent);
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${gameInfo.color} p-4`}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-gray-900 bg-opacity-90 rounded-lg p-4 mb-6 border border-gray-700">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
                <span className="text-4xl mr-3">{gameIcon}</span>
                <h1 className="text-3xl font-bold text-yellow-400">{gameTitle}</h1>
              </div>
            <button 
              onClick={onCancel}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>

        <div className="bg-gray-900 bg-opacity-90 rounded-lg p-8 border border-gray-700 text-center">
          {status === 'searching' ? (
            <>
              <div className="text-5xl mb-6">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="inline-block"
                >
                  🔍
                </motion.div>
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Searching for Opponent</h2>
              <p className="text-gray-300 mb-2">
                Looking for a player with a stake of {stake} TEST (±0.1 TEST tolerance)
              </p>
              <p className="text-gray-400 mb-6">
                Search time: {Math.floor(searchTime / 60)}:{String(searchTime % 60).padStart(2, '0')}
              </p>
              
              <div className="max-w-md mx-auto">
                <div className="bg-gray-800 rounded-full h-4 mb-4 overflow-hidden">
                  <motion.div 
                    className="bg-green-500 h-full"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
                  />
                </div>
                
                <div className="grid grid-cols-3 gap-4 mt-8">
                  <div className="bg-gray-800 rounded-lg p-4">
                    <p className="text-gray-400">Stake</p>
                    <p className="text-2xl font-bold text-yellow-400">{stake} TEST</p>
                  </div>
                  <div className="bg-gray-800 rounded-lg p-4">
                    <p className="text-gray-400">Tolerance</p>
                    <p className="text-2xl font-bold text-green-400">±0.1 TEST</p>
                  </div>
                  <div className="bg-gray-800 rounded-lg p-4">
                    <p className="text-gray-400">Queue</p>
                    <p className="text-2xl font-bold text-blue-400">#{Math.floor(Math.random() * 10) + 1}</p>
                  </div>
                </div>
              </div>
            </>
          ) : status === 'found' ? (
            <>
              <div className="text-5xl mb-6">🎉</div>
              <h2 className="text-3xl font-bold text-white mb-4">Match Found!</h2>
              <p className="text-gray-300 mb-6">
                A worthy opponent has been found for your battle
              </p>
              
              {opponent && (
                <div className="max-w-md mx-auto bg-gray-800 rounded-xl p-6 border border-green-600 mb-8">
                  <div className="flex items-center justify-center mb-4">
                    <div className="text-4xl mr-4">{opponent.avatar}</div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">{opponent.name}</h3>
                      <p className="text-gray-400">Online now</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="bg-gray-700 rounded-lg p-3">
                      <p className="text-gray-400">Stake</p>
                      <p className="text-xl font-bold text-yellow-400">{stake} TEST</p>
                    </div>
                    <div className="bg-gray-700 rounded-lg p-3">
                      <p className="text-gray-400">Game</p>
                      <p className="text-xl font-bold text-white">{gameTitle}</p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="flex justify-center space-x-4">
                <button
                  onClick={onCancel}
                  className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmMatch}
                  className="bg-green-700 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  CONFIRM MATCH
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-5xl mb-6">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="inline-block"
                >
                  ⚔️
                </motion.div>
              </div>
              <h2 className="text-3xl font-bold text-yellow-400 mb-4">Confirming Match</h2>
              <p className="text-gray-300 mb-6">
                Waiting for opponent to confirm...
              </p>
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-green-500"></div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Matchmaking;