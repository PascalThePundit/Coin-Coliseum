import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

interface GameCard {
  id: string;
  title: string;
  description: string;
  route: string;
  icon: string;
}

const Carousel: React.FC = () => {
  const navigate = useNavigate();

  const games: GameCard[] = [
    {
      id: 'snake',
      title: 'Snake',
      description: 'Test-token-eating snake! Guide your snake to eat TEST logos without hitting walls.',
      route: '/play/snake',
      icon: '🐍'
    },
    {
      id: 'rps',
      title: 'Rock Paper Scissors',
      description: 'First to 3 wins with commit-reveal strategy. Classic game, high stakes!',
      route: '/play/rps',
      icon: '✊'
    },
    {
      id: 'fruit',
      title: 'Fruit Slice',
      description: 'Slice fruits, avoid bombs! First to 10 points wins in this sword-swinging game.',
      route: '/play/fruit',
      icon: '🔪'
    },
    {
      id: 'grab',
      title: 'Grab and Go',
      description: '1-minute tap fest! Collect coins, avoid bombs in this fast-paced game.',
      route: '/play/grab',
      icon: '🎯'
    },
    {
      id: 'luck',
      title: 'Luck/Duel Game',
      description: 'Best-of-10 with SUDDEN DEATH! Test your luck in the ultimate coin battle.',
      route: '/play/luck',
      icon: '🎲'
    }
  ];

  const handlePlayClick = (route: string) => {
    navigate(route);
  };

  return (
    <div className="relative">
      {/* Horizontal scrollable container for mobile */}
      <div className="flex overflow-x-auto pb-4 -mx-2 px-2 scrollbar-hide snap-x snap-mandatory">
        <div className="flex space-x-6 w-max">
          {games.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10, scale: 1.03 }}
              className="snap-start w-80 flex-shrink-0"
            >
              <div className="bg-gradient-to-br from-black to-green-900 rounded-xl p-6 shadow-xl border border-green-400 cursor-pointer h-full flex flex-col backdrop-blur-sm hover:shadow-green-400/50 transition-all duration-300"
                style={{ 
                  boxShadow: '0 0 15px rgba(72, 255, 108, 0.5)',
                  border: '1px solid rgba(72, 255, 108, 0.7)'
                }}
              >
                <div className="text-5xl mb-4 text-white">{game.icon}</div>
                <h3 className="text-2xl font-bold text-white mb-2">{game.title}</h3>
                <p className="text-gray-300 mb-4 flex-grow">{game.description}</p>
                <button 
                  onClick={() => handlePlayClick(game.route)}
                  className="bg-transparent border-2 border-green-400 text-white font-bold py-2 px-4 rounded-lg transition-all w-full hover:bg-green-400 hover:text-black hover:shadow-lg hover:shadow-green-400/50 transition-all duration-300"
                  style={{ 
                    boxShadow: '0 0 10px rgba(72, 255, 108, 0.5)'
                  }}
                >
                  Play Now
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Grid layout for desktop */}
      <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game, index) => (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -10, scale: 1.03 }}
            className="bg-gradient-to-br from-black to-green-900 rounded-xl p-6 shadow-xl cursor-pointer h-full flex flex-col backdrop-blur-sm transition-all duration-300"
            style={{ 
              boxShadow: '0 0 15px rgba(72, 255, 108, 0.5)',
              border: '1px solid rgba(72, 255, 108, 0.7)'
            }}
          >
            <div className="block h-full flex flex-col">
              <div className="text-5xl mb-4 text-white">{game.icon}</div>
              <h3 className="text-2xl font-bold text-white mb-2">{game.title}</h3>
              <p className="text-gray-300 mb-4 flex-grow">{game.description}</p>
              <button 
                onClick={() => handlePlayClick(game.route)}
                className="bg-transparent border-2 border-green-400 text-white font-bold py-2 px-4 rounded-lg transition-all hover:bg-green-400 hover:text-black hover:shadow-lg hover:shadow-green-400/50 transition-all duration-300"
                style={{ 
                  boxShadow: '0 0 10px rgba(72, 255, 108, 0.5)'
                }}
              >
                Play Now
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Carousel;