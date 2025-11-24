import React, { useState } from 'react';
import { motion } from 'framer-motion';
import GameModeModal from './modals/GameModeModal';

const Carousel: React.FC = () => {
  // Sample game data
  const games = [
    { id: 1, player1: 'ShibaInu', player2: 'Doge', stake: 10, mode: 'Skill' as const },
    { id: 2, player1: 'Pepe', player2: 'Wojak', stake: 25, mode: 'Luck' as const },
    { id: 3, player1: 'Floki', player2: 'Bonk', stake: 50, mode: 'Skill' as const },
    { id: 4, player1: 'Brett', player2: 'Miggles', stake: 100, mode: 'Luck' as const },
  ];
  
  const [selectedGame, setSelectedGame] = useState<typeof games[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleGameClick = (game: typeof games[0]) => {
    setSelectedGame(game);
    setIsModalOpen(true);
  };

  return (
    <div className="relative">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {games.map((game) => (
          <motion.div
            key={game.id}
            className="bg-gradient-to-b from-gray-800 to-black rounded-xl p-4 border border-green-700 hover:border-yellow-400 transition-all duration-300 cursor-pointer relative"
            whileHover={{ y: -5 }}
            onClick={() => handleGameClick(game)}
          >
            {/* Mode indicator badge */}
            <div className="absolute top-2 right-2">
              <div className="bg-blue-900 text-blue-300 text-xs font-bold px-2 py-1 rounded">
                Free Mode
              </div>
            </div>
            
            <div className="flex justify-between items-start mb-3">
              <div className="bg-green-900 text-green-300 text-xs font-bold px-2 py-1 rounded">
                {game.mode} Arena
              </div>
              <div className="bg-yellow-900 text-yellow-300 text-xs font-bold px-2 py-1 rounded">
                {game.stake} TEST
              </div>
            </div>
            
            <div className="flex justify-between items-center mb-3">
              <div className="text-center">
                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center mx-auto mb-1">
                  <span className="text-white font-bold text-sm">
                    {game.player1.charAt(0)}
                  </span>
                </div>
                <div className="text-white text-sm font-medium truncate max-w-[70px]">
                  {game.player1}
                </div>
              </div>
              
              <div className="text-green-400 font-bold">VS</div>
              
              <div className="text-center">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center mx-auto mb-1">
                  <span className="text-white font-bold text-sm">
                    {game.player2.charAt(0)}
                  </span>
                </div>
                <div className="text-white text-sm font-medium truncate max-w-[70px]">
                  {game.player2}
                </div>
              </div>
            </div>
            
            {/* Staked mode indicator */}
            <div className="mt-3">
              <div className="bg-yellow-900 text-yellow-300 text-xs font-bold px-2 py-1 rounded inline-block">
                Staked Mode Available
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      {selectedGame && (
        <GameModeModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          gameId={selectedGame.id}
          gameData={selectedGame}
        />
      )}
    </div>
  );
};

export default Carousel;