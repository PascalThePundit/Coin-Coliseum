import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface RecentWin {
  id: string;
  username: string;
  game: string;
  stake: number;
  outcome: string;
  time: string;
}

const AsidePanel: React.FC = () => {
  const [recentWins, setRecentWins] = useState<RecentWin[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock recent wins data
  useEffect(() => {
    // In a real implementation, this would come from the blockchain or API
    const mockWins: RecentWin[] = [
      { id: '1', username: 'Ares4927', game: 'Luck Arena', stake: 0.5, outcome: 'Won 0.95 SOL', time: '2 min ago' },
      { id: '2', username: 'Zeus1834', game: 'Snake', stake: 0.25, outcome: 'Won 0.47 SOL', time: '5 min ago' },
      { id: '3', username: 'Hera7391', game: 'RPS', stake: 1.0, outcome: 'Won 1.9 SOL', time: '8 min ago' },
      { id: '4', username: 'Apollo2847', game: 'Fruit Slice', stake: 0.1, outcome: 'Won 0.19 SOL', time: '12 min ago' },
      { id: '5', username: 'Artemis9103', game: 'Grab & Go', stake: 0.3, outcome: 'Won 0.57 SOL', time: '15 min ago' },
      { id: '6', username: 'Poseidon5729', game: 'Luck Arena', stake: 0.75, outcome: 'Won 1.42 SOL', time: '18 min ago' },
      { id: '7', username: 'Athena3847', game: 'Snake', stake: 0.2, outcome: 'Won 0.38 SOL', time: '22 min ago' },
      { id: '8', username: 'Hermes1938', game: 'RPS', stake: 0.4, outcome: 'Won 0.76 SOL', time: '25 min ago' },
      { id: '9', username: 'Dionysus4829', game: 'Fruit Slice', stake: 0.15, outcome: 'Won 0.28 SOL', time: '28 min ago' },
      { id: '10', username: 'Hestia7392', game: 'Grab & Go', stake: 0.25, outcome: 'Won 0.47 SOL', time: '32 min ago' },
    ];
    
    setTimeout(() => {
      setRecentWins(mockWins);
      setLoading(false);
    }, 1000);
  }, []);

  return (
    <div className="space-y-6">
      {/* Recent Wins Ticker */}
      <div className="bg-gray-900 bg-opacity-80 rounded-xl p-6 border border-green-800">
        <h2 className="text-2xl font-bold text-yellow-400 mb-4 flex items-center">
          <span className="mr-2">🏆</span>
          <span>Recent Wins</span>
        </h2>
        
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-green-700 scrollbar-track-gray-800">
            <div className="space-y-3">
              {recentWins.map((win, index) => (
                <motion.div
                  key={win.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ x: 5 }}
                  className="bg-gray-800 rounded-lg p-3 border border-gray-700 hover:border-green-500 transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center mr-3">
                        <span className="text-white font-bold text-xs">
                          {win.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-bold text-white truncate max-w-[80px]">{win.username}</h3>
                        <p className="text-gray-400 text-xs">{win.game}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 font-bold text-sm">+{win.outcome}</p>
                      <p className="text-gray-500 text-xs">{win.time}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-between items-center">
                    <span className="text-yellow-400 text-xs font-medium">{win.stake} SOL</span>
                    <span className="text-green-400 text-xs">WON</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tournaments Section */}
      <div className="bg-gray-900 bg-opacity-80 rounded-xl p-6 border border-green-800">
        <h2 className="text-2xl font-bold text-yellow-400 mb-4 flex items-center">
          <span className="mr-2">🏆</span>
          <span>Tournaments</span>
        </h2>
        
        <div className="space-y-4">
          <Link to="/tournaments/host" className="block">
            <motion.div
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-gradient-to-r from-green-700 to-green-900 rounded-lg p-4 hover:from-green-600 hover:to-green-800 transition-all cursor-pointer border border-green-600"
            >
              <div className="flex items-center">
                <div className="mr-3 text-2xl">👑</div>
                <div>
                  <h3 className="font-bold text-white">Host a Tournament</h3>
                  <p className="text-green-200 text-sm">Create your own competition</p>
                </div>
              </div>
            </motion.div>
          </Link>
          
          <Link to="/tournaments" className="block">
            <motion.div
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-gradient-to-r from-purple-700 to-purple-900 rounded-lg p-4 hover:from-purple-600 hover:to-purple-800 transition-all cursor-pointer border border-purple-600"
            >
              <div className="flex items-center">
                <div className="mr-3 text-2xl">🌍</div>
                <div>
                  <h3 className="font-bold text-white">Join Worldwide Tournaments</h3>
                  <p className="text-purple-200 text-sm">Compete in global events</p>
                </div>
              </div>
            </motion.div>
          </Link>
        </div>
      </div>

      {/* Arena Stats */}
      <div className="bg-gray-900 bg-opacity-80 rounded-xl p-6 border border-green-800">
        <h2 className="text-2xl font-bold text-yellow-400 mb-4 flex items-center">
          <span className="mr-2">📊</span>
          <span>Arena Stats</span>
        </h2>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-800 rounded-lg p-3 text-center border border-gray-700">
            <p className="text-2xl font-bold text-coliseum-gold">247</p>
            <p className="text-gray-400 text-sm">Total Battles</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center border border-gray-700">
            <p className="text-2xl font-bold text-coliseum-gold">1,234</p>
            <p className="text-gray-400 text-sm">SOL Wagered</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center border border-gray-700">
            <p className="text-2xl font-bold text-coliseum-gold">89</p>
            <p className="text-gray-400 text-sm">Active Players</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center border border-gray-700">
            <p className="text-2xl font-bold text-coliseum-gold">5</p>
            <p className="text-gray-400 text-sm">Live Now</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AsidePanel;