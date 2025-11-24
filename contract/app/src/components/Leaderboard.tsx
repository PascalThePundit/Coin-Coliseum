import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Leaderboard: React.FC = () => {
  // Mock leaderboard data - in a real implementation, this would come from the blockchain
  const topGladiators = [
    { rank: 1, wallet: 'Ares4927', wins: 15, losses: 3, winRate: '83%', avatar: '🔥' },
    { rank: 2, wallet: 'Zeus1834', wins: 12, losses: 4, winRate: '75%', avatar: '⚡' },
    { rank: 3, wallet: 'Hera7391', wins: 10, losses: 5, winRate: '67%', avatar: '👑' },
    { rank: 4, wallet: 'Apollo2847', wins: 8, losses: 4, winRate: '67%', avatar: '☀️' },
    { rank: 5, wallet: 'Artemis9103', wins: 7, losses: 6, winRate: '54%', avatar: '🏹' },
    { rank: 6, wallet: 'Poseidon5729', wins: 6, losses: 7, winRate: '46%', avatar: '🌊' },
    { rank: 7, wallet: 'Athena3847', wins: 5, losses: 8, winRate: '38%', avatar: '🦉' },
    { rank: 8, wallet: 'Hermes1938', wins: 4, losses: 9, winRate: '31%', avatar: '🦅' },
    { rank: 9, wallet: 'Dionysus4829', wins: 3, losses: 10, winRate: '23%', avatar: '🍇' },
    { rank: 10, wallet: 'Demeter7392', wins: 2, losses: 11, winRate: '15%', avatar: '🌾' },
  ];

  const topCoins = [
    { rank: 1, coin: 'BONK', wins: 45, battles: 67, winRate: '67%', icon: '🐕' },
    { rank: 2, coin: 'WIF', wins: 38, battles: 58, winRate: '66%', icon: '🐶' },
    { rank: 3, coin: 'PEPE', wins: 32, battles: 52, winRate: '62%', icon: '🐸' },
    { rank: 4, coin: 'DOGE', wins: 28, battles: 48, winRate: '58%', icon: '🐕' },
    { rank: 5, coin: 'SHIB', wins: 25, battles: 45, winRate: '56%', icon: '🦴' },
    { rank: 6, coin: 'FLOKI', wins: 22, battles: 42, winRate: '52%', icon: '⛵' },
    { rank: 7, coin: 'TURBO', wins: 18, battles: 38, winRate: '47%', icon: '🏎️' },
    { rank: 8, coin: 'MEW', wins: 15, battles: 35, winRate: '43%', icon: '😺' },
    { rank: 9, coin: 'POPCAT', wins: 12, battles: 32, winRate: '38%', icon: '🐱' },
    { rank: 10, coin: 'WEN', wins: 9, battles: 28, winRate: '32%', icon: '🌙' },
  ];

  const getRankEmoji = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `${rank}.`;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-yellow-400 mb-4">
            🏆 HALL OF FAME 🏆
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Celebrating the greatest gladiators and mightiest coins in the Coliseum
          </p>
          <Link
            to="/home"
            className="inline-block mt-4 text-yellow-400 hover:text-yellow-300 underline"
          >
            ← Back to Arena
          </Link>
        </div>

        {/* Stats Overview */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="bg-gradient-to-br from-blue-900 to-blue-700 rounded-lg p-6 border border-blue-500 text-center">
            <p className="text-4xl font-bold text-blue-300 mb-2">247</p>
            <p className="text-gray-300">Total Battles</p>
          </div>
          <div className="bg-gradient-to-br from-green-900 to-green-700 rounded-lg p-6 border border-green-500 text-center">
            <p className="text-4xl font-bold text-green-300 mb-2">1,234</p>
            <p className="text-gray-300">TEST Wagered</p>
          </div>
          <div className="bg-gradient-to-br from-purple-900 to-purple-700 rounded-lg p-6 border border-purple-500 text-center">
            <p className="text-4xl font-bold text-purple-300 mb-2">89</p>
            <p className="text-gray-300">Active Gladiators</p>
          </div>
        </motion.div>

        {/* Leaderboards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Gladiators */}
          <motion.div 
            className="bg-gray-800 rounded-lg p-6 border border-gray-700"
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-3xl font-bold text-white mb-6 text-center flex items-center justify-center">
              <span className="text-4xl mr-3">⚔️</span>
              Top Gladiators
            </h2>
            <div className="space-y-4">
              {topGladiators.map((gladiator, index) => (
                <motion.div
                  key={gladiator.rank}
                  className="bg-gray-700 rounded-lg p-4 border border-gray-600 flex items-center justify-between hover:border-yellow-500 transition-all"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl">{getRankEmoji(gladiator.rank)}</span>
                    <div className="text-3xl mr-3">{gladiator.avatar}</div>
                    <div>
                      <p className="text-white font-semibold">{gladiator.wallet}</p>
                      <p className="text-gray-400 text-sm">
                        {gladiator.wins}W - {gladiator.losses}L
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-yellow-400 font-bold">{gladiator.winRate}</p>
                    <p className="text-gray-400 text-sm">Win Rate</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Top Coins */}
          <motion.div 
            className="bg-gray-800 rounded-lg p-6 border border-gray-700"
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-3xl font-bold text-white mb-6 text-center flex items-center justify-center">
              <span className="text-4xl mr-3">🪙</span>
              Strongest Coins
            </h2>
            <div className="space-y-4">
              {topCoins.map((coin, index) => (
                <motion.div
                  key={coin.rank}
                  className="bg-gray-700 rounded-lg p-4 border border-gray-600 flex items-center justify-between hover:border-yellow-500 transition-all"
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl">{getRankEmoji(coin.rank)}</span>
                    <div className="text-3xl mr-3">{coin.icon}</div>
                    <div>
                      <p className="text-white font-semibold">{coin.coin}</p>
                      <p className="text-gray-400 text-sm">
                        {coin.wins} wins in {coin.battles} battles
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-yellow-400 font-bold">{coin.winRate}</p>
                    <p className="text-gray-400 text-sm">Win Rate</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Hall of Fame */}
        <motion.div 
          className="mt-8 bg-gray-800 rounded-lg p-6 border border-gray-700"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="text-3xl font-bold text-white mb-6 text-center flex items-center justify-center">
            <span className="text-4xl mr-3">🏛️</span>
            Hall of Fame
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-red-900 to-red-700 rounded-lg p-4 text-center border border-red-500">
              <p className="text-3xl mb-2">👑</p>
              <h3 className="font-bold text-white">Most Victorious</h3>
              <p className="text-yellow-300">Ares4927 (15 wins)</p>
            </div>
            <div className="bg-gradient-to-br from-blue-900 to-blue-700 rounded-lg p-4 text-center border border-blue-500">
              <p className="text-3xl mb-2">💰</p>
              <h3 className="font-bold text-white">Highest Earner</h3>
              <p className="text-yellow-300">Zeus1834 (12.5 TEST)</p>
            </div>
            <div className="bg-gradient-to-br from-green-900 to-green-700 rounded-lg p-4 text-center border border-green-500">
              <p className="text-3xl mb-2">🔥</p>
              <h3 className="font-bold text-white">Longest Win Streak</h3>
              <p className="text-yellow-300">Hera7391 (7 wins)</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Leaderboard;