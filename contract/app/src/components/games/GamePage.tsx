import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMatchmaking } from '../../utils/anchor';
import StakeInput from './StakeInput';
import Matchmaking from './Matchmaking';
import MatchConfirmation from './MatchConfirmation';

interface GameInfo {
  title: string;
  icon: string;
  color: string;
  description: string;
  rules: string[];
  minStake: number;
  maxStake: number;
}

const GamePage: React.FC = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { connected } = useWallet();
  const { createMatch, findMatches, joinMatch, confirmMatch } = useMatchmaking();
  const [showStakeInput, setShowStakeInput] = useState(false);
  const [showMatchmaking, setShowMatchmaking] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [stakeAmount, setStakeAmount] = useState<number>(0);
  const [matchId, setMatchId] = useState<string>('');
  const [opponent, setOpponent] = useState<string>('');

  // Game information with stake ranges
  const gameInfo: { [key: string]: GameInfo } = {
    luck: {
      title: 'Luck Arena',
      icon: '🎲',
      color: 'from-purple-600 to-indigo-800',
      description: 'Best-of-10 with SUDDEN DEATH! Test your luck in the ultimate coin battle.',
      minStake: 0.1,
      maxStake: 10,
      rules: [
        'Each player selects a coin to represent them in battle',
        '10 rounds of coin flips determine the winner of each round',
        'First player to win 6 rounds wins the match',
        'If tied 5-5, sudden death rounds continue until one player wins',
        'Stake amount is determined before the match begins',
        'Winner takes the pot minus a small network fee'
      ]
    },
    rps: {
      title: 'Rock Paper Scissors',
      icon: '✊',
      color: 'from-red-600 to-orange-600',
      description: 'First to 3 wins with commit-reveal strategy. Classic game, high stakes!',
      minStake: 0.05,
      maxStake: 5,
      rules: [
        'Players simultaneously select Rock, Paper, or Scissors',
        'Commit-reveal protocol ensures fair play without cheating',
        'First player to win 3 rounds wins the match',
        'In case of a tie, the round is replayed',
        'Stakes are locked before the match begins',
        'Winner receives the pot minus network fees'
      ]
    },
    grab: {
      title: 'Grab & Go',
      icon: '🎯',
      color: 'from-yellow-600 to-amber-800',
      description: '1-minute tap fest! Collect coins, avoid bombs in this fast-paced game.',
      minStake: 0.01,
      maxStake: 2,
      rules: [
        '60-second gameplay session',
        'Coins spawn randomly across the screen - tap to collect (+2 points)',
        'Bombs also spawn randomly - avoid them (-1 point)',
        'Player with the highest score at the end wins',
        'If tied, sudden death mode activates with one coin vs one bomb',
        'Winner determined when scores differ by 1 point',
        'Stakes are locked before the match begins'
      ]
    },
    snake: {
      title: 'Snake',
      icon: '🐍',
      color: 'from-green-600 to-emerald-800',
      description: 'Test-token-eating snake! Guide your snake to eat TEST logos without hitting walls.',
      minStake: 0.02,
      maxStake: 3,
      rules: [
        'Classic snake gameplay with SOL logos as food',
        'Player with fewer SOLs eaten loses when:',
        'Opponent reaches threshold (first to 10 SOLs)',
        'Timer ends (60-90 seconds)',
        'A player dies (hits wall/self)',
        'Controls: WASD/Arrows + mobile swipe',
        'Stakes are locked before the match begins',
        'Winner takes the pot minus network fees'
      ]
    },
    fruit: {
      title: 'Fruit Slice',
      icon: '🔪',
      color: 'from-pink-600 to-rose-800',
      description: 'Slice fruits, avoid bombs! First to 10 points wins in this sword-swinging game.',
      minStake: 0.05,
      maxStake: 4,
      rules: [
        'Center fruit spawns randomly',
        'Each user has a sword aimed at fruit',
        'On tap, sword swings to slice the fruit',
        'Slice fruit = +1 point',
        'Slice bomb = -1 point',
        'First to 10 points wins',
        'No timer needed - play continues until win condition met',
        'Stakes are locked before the match begins',
        'Winner takes the pot minus network fees'
      ]
    }
  };

  const currentGame = gameInfo[gameId || ''] || gameInfo.luck;

  const handlePlayGame = () => {
    if (!connected) {
      alert('Please connect your wallet first');
      return;
    }
    
    setShowStakeInput(true);
  };

  const handleStakeConfirm = async (stake: number) => {
    try {
      setStakeAmount(stake);
      setShowStakeInput(false);
      
      // Create a match with escrow
      const { matchId, match } = await createMatch(gameId || 'luck', stake);
      setMatchId(matchId);
      setShowMatchmaking(true);
    } catch (error) {
      console.error('Error creating match:', error);
      alert('Failed to create match. Please try again.');
    }
  };

  const handleMatchmakingCancel = () => {
    setShowMatchmaking(false);
  };

  const handleMatchFound = async (opponent: { id: string; name: string; avatar: string }) => {
    try {
      // In a real implementation, this would join an existing match in the smart contract
      const result = await joinMatch(matchId, stakeAmount);
      setOpponent(opponent.name);
      setShowMatchmaking(false);
      setShowConfirmation(true);
    } catch (error) {
      console.error('Error joining match:', error);
      alert('Failed to join match. Please try again.');
    }
  };

  const handleConfirmationConfirm = async () => {
    try {
      // Confirm the match in the smart contract
      const result = await confirmMatch(matchId);
      
      // Redirect to the game arena
      navigate(`/arena/${matchId}`);
    } catch (error) {
      console.error('Error confirming match:', error);
      alert('Failed to confirm match. Please try again.');
    }
  };

  const handleConfirmationCancel = () => {
    setShowConfirmation(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className={`bg-gradient-to-r ${currentGame.color} rounded-lg p-6 mb-6`}>
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <span className="text-5xl mr-4">{currentGame.icon}</span>
              <div>
                <h1 className="text-4xl font-bold text-white">{currentGame.title}</h1>
                <p className="text-xl text-gray-200">{currentGame.description}</p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/home')}
              className="bg-black bg-opacity-30 hover:bg-opacity-50 text-white font-bold py-2 px-4 rounded-lg transition-all"
            >
              Back to Home
            </button>
          </div>
        </div>

        {/* Game Preview */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
          <h2 className="text-2xl font-bold text-white mb-4">Game Preview</h2>
          <div className="bg-gray-900 rounded-lg p-8 h-64 flex items-center justify-center border-2 border-dashed border-gray-700">
            <div className="text-center">
              <div className="text-6xl mb-4">{currentGame.icon}</div>
              <p className="text-xl text-gray-400">{currentGame.title} gameplay would appear here</p>
            </div>
          </div>
        </div>

        {/* How to Play */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
          <h2 className="text-2xl font-bold text-white mb-4">How to Play</h2>
          <ul className="list-disc pl-5 space-y-2 text-gray-300">
            {currentGame.rules.map((rule, index) => (
              <li key={index}>{rule}</li>
            ))}
          </ul>
        </div>

        {/* Stake Selection */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
          <h2 className="text-2xl font-bold text-white mb-4">Select Stake</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[0.1, 0.25, 0.5, 1.0].map((amount) => (
              <button
                key={amount}
                className="bg-gray-700 hover:bg-gray-600 rounded-lg p-4 text-center transition-all border-2 border-gray-600 hover:border-yellow-500"
              >
                <p className="text-2xl font-bold text-yellow-400">{amount} TEST</p>
                <p className="text-gray-400">Potential Win: {(amount * 1.9).toFixed(2)} TEST</p>
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-center">
            <button
              onClick={handlePlayGame}
              className={`bg-gradient-to-r ${currentGame.color} hover:from-opacity-80 hover:to-opacity-80 text-white font-bold py-4 px-8 rounded-lg text-xl transition-all`}
            >
              START MATCH
            </button>
          </div>
        </div>

        {/* Match History */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-2xl font-bold text-white mb-4">Recent Matches</h2>
          <div className="text-center py-8 text-gray-500">
            No recent matches found. Be the first to play {currentGame.title}!
          </div>
        </div>
      </div>

      {/* Stake Input Modal */}
      <AnimatePresence>
        {showStakeInput && (
          <StakeInput
            gameId={gameId || ''}
            gameTitle={currentGame.title}
            gameIcon={currentGame.icon}
            minStake={currentGame.minStake}
            maxStake={currentGame.maxStake}
            onConfirm={handleStakeConfirm}
            onCancel={() => setShowStakeInput(false)}
          />
        )}
      </AnimatePresence>

      {/* Matchmaking Modal */}
      <AnimatePresence>
        {showMatchmaking && (
          <Matchmaking
            gameId={gameId || ''}
            gameTitle={currentGame.title}
            gameIcon={currentGame.icon}
            stake={stakeAmount}
            onCancel={handleMatchmakingCancel}
            onMatchFound={handleMatchFound}
          />
        )}
      </AnimatePresence>

      {/* Match Confirmation Modal */}
      <AnimatePresence>
        {showConfirmation && (
          <MatchConfirmation
            gameId={gameId || ''}
            gameTitle={currentGame.title}
            gameIcon={currentGame.icon}
            stake={stakeAmount}
            opponent={opponent}
            onConfirm={handleConfirmationConfirm}
            onCancel={handleConfirmationCancel}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default GamePage;