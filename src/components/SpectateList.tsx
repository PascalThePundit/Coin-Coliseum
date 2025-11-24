import React from 'react';
import { motion } from 'framer-motion';

const SpectateList: React.FC = () => {
  // Sample live battle data
  const battles = [
    { id: 1, player1: 'CryptoPunk', player2: 'BoredApe', stake: 200, mode: 'Skill', round: 2, p1Score: 1, p2Score: 0 },
    { id: 2, player1: 'MoonCat', player2: 'Hashmasks', stake: 150, mode: 'Luck', round: 5, p1Score: 3, p2Score: 2 },
    { id: 3, player1: 'ArtGobbler', player2: 'Gazers', stake: 75, mode: 'Skill', round: 1, p1Score: 0, p2Score: 0 },
  ];

  return (
    <div className="space-y-4">
      {battles.map((battle) => (
        <motion.div
          key={battle.id}
          className="bg-gradient-to-b from-gray-800 to-black rounded-xl p-4 border border-green-700"
          whileHover={{ borderColor: '#FBBF24' }}
        >
          <div className="flex justify-between items-start mb-3">
            <div className="flex items-center space-x-2">
              <div className={`px-2 py-1 rounded text-xs font-bold ${
                battle.mode === 'Skill' ? 'bg-purple-900 text-purple-300' : 'bg-blue-900 text-blue-300'
              }`}>
                {battle.mode}
              </div>
              <div className="bg-yellow-900 text-yellow-300 text-xs font-bold px-2 py-1 rounded">
                {battle.stake} TEST
              </div>
            </div>
            <div className="bg-red-900 text-red-300 text-xs font-bold px-2 py-1 rounded">
              LIVE
            </div>
          </div>
          
          <div className="flex justify-between items-center mb-3">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center mx-auto mb-2">
                <span className="text-white font-bold">
                  {battle.player1.charAt(0)}
                </span>
              </div>
              <div className="text-white font-medium truncate max-w-[90px]">
                {battle.player1}
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-green-400 font-bold text-lg">VS</div>
              <div className="text-gray-400 text-sm">Round {battle.round}</div>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center mx-auto mb-2">
                <span className="text-white font-bold">
                  {battle.player2.charAt(0)}
                </span>
              </div>
              <div className="text-white font-medium truncate max-w-[90px]">
                {battle.player2}
              </div>
            </div>
          </div>
          
          <div className="flex justify-center items-center mb-3">
            <div className="text-2xl font-bold text-white">
              {battle.p1Score} <span className="text-gray-500">-</span> {battle.p2Score}
            </div>
          </div>
          
          <button className="w-full bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white py-2 rounded-lg text-sm font-bold transition-all">
            Spectate Battle
          </button>
        </motion.div>
      ))}
    </div>
  );
};

export default SpectateList;