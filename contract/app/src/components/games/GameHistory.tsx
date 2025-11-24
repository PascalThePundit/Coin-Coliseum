import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface GameHistoryItem {
  id: string;
  gameType: string;
  opponent: string;
  stake: number;
  result: 'win' | 'loss' | 'draw';
  timestamp: string;
  duration: string;
  rounds: number;
}

const GameHistory: React.FC = () => {
  const [filter, setFilter] = useState('all');
  const [gameHistory, setGameHistory] = useState<GameHistoryItem[]>([
    {
      id: '1',
      gameType: 'luck_arena',
      opponent: 'Zeus1834',
      stake: 0.5,
      result: 'win',
      timestamp: '2023-06-15 14:30:22',
      duration: '3:42',
      rounds: 2
    },
    {
      id: '2',
      gameType: 'rock_paper_scissors',
      opponent: 'Hera7391',
      stake: 0.25,
      result: 'loss',
      timestamp: '2023-06-14 19:45:33',
      duration: '1:15',
      rounds: 1
    },
    {
      id: '3',
      gameType: 'snake',
      opponent: 'Apollo2847',
      stake: 1.0,
      result: 'win',
      timestamp: '2023-06-13 16:22:55',
      duration: '4:30',
      rounds: 3
    },
    {
      id: '4',
      gameType: 'fruit_slice',
      opponent: 'Artemis9103',
      stake: 0.1,
      result: 'loss',
      timestamp: '2023-06-12 11:45:17',
      duration: '2:18',
      rounds: 1
    },
    {
      id: '5',
      gameType: 'grab_and_go',
      opponent: 'Poseidon5729',
      stake: 0.3,
      result: 'win',
      timestamp: '2023-06-11 18:30:42',
      duration: '1:00',
      rounds: 1
    },
    {
      id: '6',
      gameType: 'luck_arena',
      opponent: 'Athena3847',
      stake: 0.75,
      result: 'win',
      timestamp: '2023-06-10 15:22:10',
      duration: '5:15',
      rounds: 3
    },
    {
      id: '7',
      gameType: 'rock_paper_scissors',
      opponent: 'Hermes1938',
      stake: 0.2,
      result: 'loss',
      timestamp: '2023-06-09 12:45:33',
      duration: '0:45',
      rounds: 1
    },
    {
      id: '8',
      gameType: 'snake',
      opponent: 'Dionysus4829',
      stake: 0.5,
      result: 'win',
      timestamp: '2023-06-08 19:15:22',
      duration: '3:20',
      rounds: 2
    },
  ]);

  const gameTypeInfo = (gameType: string) => {
    switch (gameType) {
      case 'luck_arena': return { name: 'Luck Arena', icon: '🎲', color: 'purple' };
      case 'rock_paper_scissors': return { name: 'RPS', icon: '✊', color: 'red' };
      case 'grab_and_go': return { name: 'Grab & Go', icon: '🎯', color: 'yellow' };
      case 'snake': return { name: 'Snake', icon: '🐍', color: 'green' };
      case 'fruit_slice': return { name: 'Fruit Slice', icon: '🔪', color: 'pink' };
      default: return { name: gameType, icon: '🎮', color: 'gray' };
    }
  };

  const getResultColor = (result: GameHistoryItem['result']) => {
    switch (result) {
      case 'win': return 'text-green-400';
      case 'loss': return 'text-red-400';
      case 'draw': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getResultText = (result: GameHistoryItem['result']) => {
    switch (result) {
      case 'win': return 'Victory!';
      case 'loss': return 'Defeat';
      case 'draw': return 'Draw';
      default: return 'Unknown';
    }
  };

  const filteredHistory = filter === 'all' 
    ? gameHistory 
    : gameHistory.filter(item => item.gameType.includes(filter));

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-green-700">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-yellow-400">🎮 Game History</h1>
            <Link 
              to="/home"
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <p className="text-gray-400 text-sm">Total Games</p>
            <p className="text-2xl font-bold text-white">{gameHistory.length}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <p className="text-gray-400 text-sm">Wins</p>
            <p className="text-2xl font-bold text-green-400">
              {gameHistory.filter(g => g.result === 'win').length}
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <p className="text-gray-400 text-sm">Losses</p>
            <p className="text-2xl font-bold text-red-400">
              {gameHistory.filter(g => g.result === 'loss').length}
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <p className="text-gray-400 text-sm">Win Rate</p>
            <p className="text-2xl font-bold text-yellow-400">
              {gameHistory.length > 0 
                ? Math.round((gameHistory.filter(g => g.result === 'win').length / gameHistory.length) * 100) 
                : 0}%
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-gray-700">
          <div className="flex flex-wrap gap-2">
            {['all', 'luck_arena', 'rock_paper_scissors', 'grab_and_go', 'snake', 'fruit_slice'].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-4 py-2 rounded-lg capitalize ${
                  filter === type
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {type === 'all' ? 'All Games' : type.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Game History List */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-750">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Game
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Opponent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Stake
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Result
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Rounds
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredHistory.map((game, index) => {
                  const gameInfo = gameTypeInfo(game.gameType);
                  return (
                    <motion.tr
                      key={game.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-750"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`text-2xl mr-3 text-${gameInfo.color}-400`}>{gameInfo.icon}</div>
                          <div>
                            <div className="text-white font-medium">{gameInfo.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">{game.opponent}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-yellow-400">{game.stake} TEST</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`font-bold ${getResultColor(game.result)}`}>
                          {getResultText(game.result)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {game.duration}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {game.rounds}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {game.timestamp}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Favorite Games */}
        <div className="mt-8 bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-2xl font-bold text-white mb-4">Favorite Games</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <div className="text-4xl mb-2">🎲</div>
              <h3 className="font-bold text-white">Luck Arena</h3>
              <p className="text-gray-400 text-sm">32 games played</p>
              <p className="text-green-400 font-bold">65% win rate</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <div className="text-4xl mb-2">🐍</div>
              <h3 className="font-bold text-white">Snake</h3>
              <p className="text-gray-400 text-sm">18 games played</p>
              <p className="text-green-400 font-bold">72% win rate</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <div className="text-4xl mb-2">✊</div>
              <h3 className="font-bold text-white">RPS</h3>
              <p className="text-gray-400 text-sm">14 games played</p>
              <p className="text-red-400 font-bold">43% win rate</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameHistory;