import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface GameCard {
  id: string;
  title: string;
  description: string;
  route: string;
  icon: string;
  color: string;
}

const Carousel: React.FC = () => {
  const games: GameCard[] = [
    {
      id: 'luck',
      title: 'Luck Arena',
      description: 'Best-of-10 with SUDDEN DEATH! Test your luck in the ultimate coin battle.',
      route: '/play/luck',
      icon: '🎲',
      color: 'from-purple-600 to-indigo-800'
    },
    {
      id: 'rps',
      title: 'Rock Paper Scissors',
      description: 'First to 3 wins with commit-reveal strategy. Classic game, high stakes!',
      route: '/play/rps',
      icon: '✊',
      color: 'from-red-600 to-orange-600'
    },
    {
      id: 'grab',
      title: 'Grab & Go',
      description: '1-minute tap fest! Collect coins, avoid bombs in this fast-paced game.',
      route: '/play/grab',
      icon: '🎯',
      color: 'from-yellow-600 to-amber-800'
    },
    {
      id: 'snake',
      title: 'Snake',
      description: 'Sol-eating snake! Guide your snake to eat SOL logos without hitting walls.',
      route: '/play/snake',
      icon: '🐍',
      color: 'from-green-600 to-emerald-800'
    },
    {
      id: 'fruit',
      title: 'Fruit Slice',
      description: 'Slice fruits, avoid bombs! First to 10 points wins in this sword-swinging game.',
      route: '/play/fruit',
      icon: '🔪',
      color: 'from-pink-600 to-rose-800'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {games.map((game, index) => (
        <motion.div
          key={game.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ y: -10, scale: 1.03 }}
          className={`bg-gradient-to-br ${game.color} rounded-xl p-6 shadow-xl border border-gray-700 cursor-pointer h-full flex flex-col`}
        >
          <Link to={game.route} className="block h-full flex flex-col">
            <div className="text-5xl mb-4">{game.icon}</div>
            <h3 className="text-2xl font-bold text-white mb-2">{game.title}</h3>
            <p className="text-gray-200 mb-4 flex-grow">{game.description}</p>
            <div className="flex space-x-3 mt-auto">
              <button className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-bold py-2 px-4 rounded-lg transition-all flex-grow">
                Play Now
              </button>
              <button className="bg-black bg-opacity-30 hover:bg-opacity-50 text-white font-bold py-2 px-4 rounded-lg transition-all">
                Rules
              </button>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
};

export default Carousel;