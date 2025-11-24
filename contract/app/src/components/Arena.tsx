import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

interface BattleState {
  players: string[];
  coins: string[];
  currentRound: number;
  roundResults: string[];
  isPlaying: boolean;
  winner?: string;
}

const Arena: React.FC = () => {
  const { battleId } = useParams();
  const navigate = useNavigate();
  const [battle, setBattle] = useState<BattleState>({
    players: ['Ares4927', 'Zeus1834'],
    coins: ['BONK', 'WIF'],
    currentRound: 1,
    roundResults: [],
    isPlaying: false,
  });

  const [animating, setAnimating] = useState(false);

  const playRound = async () => {
    setAnimating(true);
    setBattle(prev => ({ ...prev, isPlaying: true }));

    // Simulate battle animation
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Random winner for demo
    const winner = Math.random() > 0.5 ? battle.players[0] : battle.players[1];
    const newResults = [...battle.roundResults, winner];
    
    // Check for overall winner (2 out of 3)
    const player1Wins = newResults.filter(w => w === battle.players[0]).length;
    const player2Wins = newResults.filter(w => w === battle.players[1]).length;
    
    const overallWinner = player1Wins >= 2 ? battle.players[0] : 
                         player2Wins >= 2 ? battle.players[1] : undefined;

    setBattle(prev => ({
      ...prev,
      roundResults: newResults,
      currentRound: prev.currentRound + 1,
      isPlaying: false,
      winner: overallWinner,
    }));

    setAnimating(false);

    if (overallWinner) {
      setTimeout(() => navigate(`/results/${battleId}`), 1500);
    }
  };

  const getRoundIcon = (index: number) => {
    if (index < battle.roundResults.length) {
      return battle.roundResults[index] === battle.players[0] ? '🥇' : '🥈';
    }
    return '⚔️';
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-yellow-400 mb-4">
            🏛️ THE COLISEUM 🏛️
          </h1>
          <div className="flex justify-center space-x-4 mb-6">
            {[0, 1, 2].map(i => (
              <div key={i} className="text-4xl">
                {getRoundIcon(i)}
              </div>
            ))}
          </div>
          <p className="text-xl text-gray-300">
            Round {battle.currentRound} of 3
          </p>
        </div>

        {/* Battle Arena */}
        <div className="bg-gray-800 rounded-lg p-8 mb-8 border border-gray-700">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-12 md:space-y-0 md:space-x-8">
            {/* Player 1 */}
            <motion.div 
              className={`text-center flex-1 ${animating ? 'animate-bounce' : ''}`}
              animate={animating ? { x: [-10, 10, -10] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <div className="text-8xl mb-4">🪙</div>
              <h3 className="text-2xl font-bold text-white mb-2">{battle.coins[0]}</h3>
              <p className="text-gray-400">{battle.players[0]}</p>
              <div className="mt-4">
                <p className="text-yellow-400 font-bold">
                  Wins: {battle.roundResults.filter(w => w === battle.players[0]).length}
                </p>
              </div>
            </motion.div>

            {/* VS */}
            <div className={`text-center ${animating ? 'animate-pulse' : ''}`}>
              <div className="text-6xl text-red-500 font-bold">VS</div>
              {battle.isPlaying && (
                <div className="text-yellow-400 text-xl mt-4 animate-pulse">
                  ⚡ BATTLING ⚡
                </div>
              )}
            </div>

            {/* Player 2 */}
            <motion.div 
              className={`text-center flex-1 ${animating ? 'animate-bounce' : ''}`}
              animate={animating ? { x: [10, -10, 10] } : {}}
              transition={{ duration: 0.5, repeat: Infinity, delay: 0.2 }}
            >
              <div className="text-8xl mb-4">🪙</div>
              <h3 className="text-2xl font-bold text-white mb-2">{battle.coins[1]}</h3>
              <p className="text-gray-400">{battle.players[1]}</p>
              <div className="mt-4">
                <p className="text-yellow-400 font-bold">
                  Wins: {battle.roundResults.filter(w => w === battle.players[1]).length}
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Battle Controls */}
        <div className="text-center">
          {!battle.winner && battle.currentRound <= 3 && (
            <motion.button
              onClick={playRound}
              disabled={battle.isPlaying}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white font-bold py-4 px-8 rounded-lg text-xl transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {battle.isPlaying ? 'FIGHTING...' : `FIGHT ROUND ${battle.currentRound}!`}
            </motion.button>
          )}

          {battle.winner && (
            <motion.div 
              className="text-center animate-pulse"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
            >
              <h2 className="text-4xl font-bold text-yellow-400 mb-4">
                🏆 CHAMPION CROWNED! 🏆
              </h2>
              <p className="text-2xl text-white">
                {battle.winner} wins the battle!
              </p>
            </motion.div>
          )}
        </div>

        {/* Battle History */}
        {battle.roundResults.length > 0 && (
          <motion.div 
            className="mt-8 bg-gray-800 rounded-lg p-6 border border-gray-700"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            <h3 className="text-xl font-bold text-white mb-4">Battle History</h3>
            <div className="flex justify-center space-x-6">
              {battle.roundResults.map((winner, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl mb-2">
                    {winner === battle.players[0] ? '🥇' : '🥈'}
                  </div>
                  <p className="text-gray-400 text-sm">Round {index + 1}</p>
                  <p className="text-white font-semibold">{winner}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Battle Info */}
        <motion.div 
          className="mt-8 bg-gray-800 rounded-lg p-6 border border-gray-700"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-xl font-bold text-white mb-4">Battle Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-gray-400">Stake</p>
              <p className="text-2xl font-bold text-yellow-400">0.5 TEST</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-gray-400">Payout</p>
              <p className="text-2xl font-bold text-green-400">0.95 TEST</p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-gray-400">Network Fee</p>
              <p className="text-2xl font-bold text-blue-400">0.05 TEST</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Arena;