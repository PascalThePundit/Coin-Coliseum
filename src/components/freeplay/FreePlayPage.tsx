import React, { useState } from 'react';
import { motion } from 'framer-motion';
import FreePlaySkillArena from './FreePlaySkillArena';
import FreePlayLuckArena from './FreePlayLuckArena';

const FreePlayPage: React.FC = () => {
  const [selectedMode, setSelectedMode] = useState<'skill' | 'luck' | null>(null);
  const [aiOpponent, setAiOpponent] = useState('Random');

  const aiOpponents = [
    { name: 'Random', difficulty: 'Easy', description: 'Random moves for casual play' },
    { name: 'Strategic', difficulty: 'Medium', description: 'Uses basic RPS strategies' },
    { name: 'Master', difficulty: 'Hard', description: 'Advanced pattern recognition' },
    { name: 'Legend', difficulty: 'Expert', description: 'Near-perfect play' },
  ];

  const handleStartGame = () => {
    if (!selectedMode) return;
    // Game will start in the respective arena component
  };

  if (selectedMode) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-900 to-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <button
              onClick={() => setSelectedMode(null)}
              className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              Back to Mode Selection
            </button>
            <h1 className="text-3xl font-bold text-yellow-400">
              {selectedMode === 'skill' ? '✊ Rock Paper Scissors' : '🎲 Luck Arena'}
            </h1>
            <div className="w-24"></div> {/* Spacer for alignment */}
          </div>
          
          {selectedMode === 'skill' ? (
            <FreePlaySkillArena aiOpponent={aiOpponent} />
          ) : (
            <FreePlayLuckArena aiOpponent={aiOpponent} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-black text-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-4 text-yellow-400">
          🆓 Free Play Mode
        </h1>
        <p className="text-center text-gray-300 mb-12 max-w-2xl mx-auto">
          Play against AI opponents without staking any tokens. All results are stored off-chain for your enjoyment!
        </p>
        
        <div className="max-w-4xl mx-auto">
          {/* Mode Selection */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-green-300 mb-6 text-center">Select Game Mode</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <motion.div
                className="bg-gradient-to-b from-gray-800 to-black rounded-xl p-6 border border-green-700 cursor-pointer hover:border-yellow-400 transition-all"
                whileHover={{ y: -5 }}
                onClick={() => setSelectedMode('skill')}
              >
                <div className="text-5xl mb-4 text-center">✊</div>
                <h3 className="text-2xl font-bold text-white mb-2 text-center">Rock Paper Scissors</h3>
                <p className="text-gray-300 text-center mb-4">
                  First to 3 wins with commit-reveal strategy. Classic game, no stakes!
                </p>
                <div className="flex justify-center">
                  <div className="bg-purple-900 text-purple-300 text-sm font-bold px-3 py-1 rounded">
                    Skill Based
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                className="bg-gradient-to-b from-gray-800 to-black rounded-xl p-6 border border-green-700 cursor-pointer hover:border-yellow-400 transition-all"
                whileHover={{ y: -5 }}
                onClick={() => setSelectedMode('luck')}
              >
                <div className="text-5xl mb-4 text-center">🎲</div>
                <h3 className="text-2xl font-bold text-white mb-2 text-center">Luck Arena</h3>
                <p className="text-gray-300 text-center mb-4">
                  Best-of-10 with SUDDEN DEATH! Test your luck against the AI.
                </p>
                <div className="flex justify-center">
                  <div className="bg-blue-900 text-blue-300 text-sm font-bold px-3 py-1 rounded">
                    Luck Based
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          
          {/* AI Opponent Selection */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-green-300 mb-6 text-center">Select AI Opponent</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {aiOpponents.map((opponent) => (
                <motion.div
                  key={opponent.name}
                  className={`bg-gradient-to-b from-gray-800 to-black rounded-lg p-4 border cursor-pointer transition-all ${
                    aiOpponent === opponent.name 
                      ? 'border-yellow-400 bg-gray-700' 
                      : 'border-green-700 hover:border-yellow-400'
                  }`}
                  whileHover={{ y: -3 }}
                  onClick={() => setAiOpponent(opponent.name)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-white">{opponent.name}</h3>
                    <div className={`text-xs font-bold px-2 py-1 rounded ${
                      opponent.difficulty === 'Easy' ? 'bg-green-900 text-green-300' :
                      opponent.difficulty === 'Medium' ? 'bg-yellow-900 text-yellow-300' :
                      opponent.difficulty === 'Hard' ? 'bg-orange-900 text-orange-300' :
                      'bg-red-900 text-red-300'
                    }`}>
                      {opponent.difficulty}
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm">{opponent.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
          
          {/* Start Button */}
          <div className="text-center">
            <button
              onClick={handleStartGame}
              disabled={!selectedMode}
              className="bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white font-bold py-4 px-8 rounded-lg text-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Start Free Play
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FreePlayPage;