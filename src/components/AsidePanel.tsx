import React from 'react';
import { motion } from 'framer-motion';
import TournamentCreation from './tournaments/TournamentCreation';

const AsidePanel: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Tournament Creation */}
      <motion.div
        className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        <TournamentCreation />
      </motion.div>
      
      {/* Leaderboard Preview */}
      <motion.div
        className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h3 className="text-xl font-bold text-yellow-400 mb-4">🏅 Top Players</h3>
        <div className="space-y-3">
          {[1, 2, 3].map((rank) => (
            <div key={rank} className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">{rank}</span>
                </div>
                <div className="text-white">Player{rank}...XYZ</div>
              </div>
              <div className="text-yellow-400 font-bold">{100 - rank * 20} Wins</div>
            </div>
          ))}
        </div>
      </motion.div>
      
      {/* Recent Activity */}
      <motion.div
        className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6 }}
      >
        <h3 className="text-xl font-bold text-yellow-400 mb-4">🔥 Recent Activity</h3>
        <div className="space-y-3">
          <div className="text-sm">
            <div className="text-green-300">PlayerXYZ won 50 TEST</div>
            <div className="text-gray-400 text-xs">2 minutes ago</div>
          </div>
          <div className="text-sm">
            <div className="text-green-300">New tournament created</div>
            <div className="text-gray-400 text-xs">5 minutes ago</div>
          </div>
          <div className="text-sm">
            <div className="text-green-300">PlayerABC joined tournament</div>
            <div className="text-gray-400 text-xs">10 minutes ago</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AsidePanel;