import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Results: React.FC = () => {
  const { battleId } = useParams();

  // Mock battle results - in a real implementation, this would come from the blockchain
  const battleResults = {
    winner: 'Ares4927',
    loser: 'Zeus1834',
    winnerCoin: 'BONK',
    loserCoin: 'WIF',
    stake: 0.5,
    totalPayout: 0.95,
    roundResults: ['Ares4927', 'Zeus1834', 'Ares4927'],
    elapsedTime: '3:42'
  };

  const shareOnTwitter = () => {
    const text = `My ${battleResults.winnerCoin} just destroyed ${battleResults.loserCoin} 2-1 in the Coliseum ⚔️ Won ${battleResults.totalPayout} TEST! @devfunpump`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 border border-green-700 text-center">
          <motion.h1 
            className="text-5xl font-bold text-yellow-400 mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 10 }}
          >
            🏆 VICTORY! 🏆
          </motion.h1>
          <motion.p 
            className="text-xl text-gray-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Battle #{battleId?.substring(0, 8)}... completed in {battleResults.elapsedTime}
          </motion.p>
        </div>

        {/* Winner Section */}
        <motion.div 
          className="bg-gradient-to-br from-green-900 to-green-700 rounded-lg p-8 mb-6 border border-green-500 text-center"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-8xl mb-4">👑</div>
          <h2 className="text-4xl font-bold text-white mb-2">
            {battleResults.winner}
          </h2>
          <p className="text-2xl text-yellow-300 mb-4">
            Fighting with {battleResults.winnerCoin}
          </p>
          <p className="text-3xl font-bold text-green-200">
            Won {battleResults.totalPayout} TEST!
          </p>
        </motion.div>

        {/* Battle Summary */}
        <motion.div 
          className="bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          <h3 className="text-2xl font-bold text-white mb-4 text-center">Battle Summary</h3>
          <div className="flex justify-center space-x-6 mb-6">
            {battleResults.roundResults.map((winner, index) => (
              <motion.div 
                key={index} 
                className="text-center"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.9 + index * 0.2 }}
              >
                <div className="text-4xl mb-2">
                  {winner === battleResults.winner ? '🥇' : '🥈'}
                </div>
                <p className="text-sm text-gray-400">Round {index + 1}</p>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-gray-300">
            Final Score: 2-1 victory for {battleResults.winnerCoin}
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          <div className="bg-gray-800 rounded-lg p-4 text-center border border-gray-700">
            <p className="text-gray-400">Stake</p>
            <p className="text-2xl font-bold text-yellow-400">{battleResults.stake} TEST</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 text-center border border-gray-700">
            <p className="text-gray-400">Payout</p>
            <p className="text-2xl font-bold text-green-400">{battleResults.totalPayout} TEST</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 text-center border border-gray-700">
            <p className="text-gray-400">Elapsed</p>
            <p className="text-2xl font-bold text-blue-400">{battleResults.elapsedTime}</p>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div 
          className="space-y-4"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.3 }}
        >
          <button
            onClick={shareOnTwitter}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-6 rounded-lg transition-colors flex items-center justify-center"
          >
            <span className="text-2xl mr-2">🐦</span>
            Share Victory on X
          </button>
          
          <Link
            to="/home"
            className="block w-full bg-gradient-to-r from-yellow-600 to-yellow-800 hover:from-yellow-500 hover:to-yellow-700 text-black font-bold py-4 px-6 rounded-lg text-center transition-all"
          >
            <span className="text-2xl mr-2">⚔️</span>
            Fight Again
          </Link>
          
          <Link
            to="/leaderboard"
            className="block w-full bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-500 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-lg text-center transition-all"
          >
            <span className="text-2xl mr-2">🏆</span>
            View Leaderboard
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default Results;