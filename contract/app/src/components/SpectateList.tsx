import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface SpectateMatch {
  id: string;
  gameType: string;
  player1: string;
  player2: string;
  stake: number;
  elapsed: string;
  status: string;
}

const SpectateList: React.FC = () => {
  const [matches, setMatches] = useState<SpectateMatch[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data - in a real implementation, this would come from the blockchain or API
  useEffect(() => {
    const mockMatches: SpectateMatch[] = [
      {
        id: '1',
        gameType: 'luck_arena',
        player1: 'Ares4927...abc1',
        player2: 'Zeus1834...def2',
        stake: 0.5,
        elapsed: '2m ago',
        status: 'playing'
      },
      {
        id: '2',
        gameType: 'rock_paper_scissors',
        player1: 'Hera7391...ghi3',
        player2: 'Apollo2847...jkl4',
        stake: 0.25,
        elapsed: '5m ago',
        status: 'playing'
      },
      {
        id: '3',
        gameType: 'snake',
        player1: 'Artemis9103...mno5',
        player2: 'Poseidon5729...pqr6',
        stake: 1.0,
        elapsed: '8m ago',
        status: 'playing'
      },
      {
        id: '4',
        gameType: 'fruit_slice',
        player1: 'Athena3847...stu7',
        player2: 'Hermes1938...vwx8',
        stake: 0.1,
        elapsed: '12m ago',
        status: 'playing'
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">No live battles currently. Check back later!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {matches.map((match, index) => {
        const gameInfo = gameTypeInfo(match.gameType);
        return (
          <motion.div
            key={match.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            className="bg-gray-800 rounded-lg p-5 border border-gray-700 hover:border-green-500 transition-all"
          >
            <Link to={`/spectate/${match.id}`} className="block">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center">
                  <span className="text-2xl mr-2">{gameInfo.icon}</span>
                  <div>
                    <h3 className="text-xl font-bold text-white">{gameInfo.name}</h3>
                    <p className="text-gray-400 text-sm">{match.elapsed}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-yellow-400 font-bold">{match.stake} TEST</p>
                  <span className="inline-block bg-green-900 text-green-300 text-xs px-2 py-1 rounded-full">
                    {match.status}
                  </span>
                </div>
              </div>
              
              <div className="flex justify-between items-center mt-4">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center mr-2">
                    <span className="text-white text-xs">P1</span>
                  </div>
                  <span className="text-white font-medium truncate max-w-[80px]">
                    {match.player1}
                  </span>
                </div>
                
                <span className="text-gray-500 mx-2">VS</span>
                
                <div className="flex items-center">
                  <span className="text-white font-medium truncate max-w-[80px] mr-2">
                    {match.player2}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
                    <span className="text-white text-xs">P2</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 flex justify-center">
                <div className="flex space-x-1">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-2 h-2 bg-gray-600 rounded-full animate-pulse" style={{animationDelay: `${i * 0.2}s`}}></div>
                  ))}
                </div>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
};

export default SpectateList;