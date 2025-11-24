import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import casinoIdle from '../../assets/casino-idle.json';
import casinoWin from '../../assets/casino-win.json';
import drumrollSound from '../../assets/drumroll.mp3';
import trumpetSound from '../../assets/trumpet.mp3';
import { saveGameResult } from '../../services/firebase';
import { useNavigate } from 'react-router-dom';

const MAX_ROUNDS = 10;

// AI strategies for dice rolling
const getAIDiceRoll = (difficulty: string, round: number, playerScore: number, aiScore: number): number => {
  switch (difficulty) {
    case 'Random':
      return Math.ceil(Math.random() * 6);
    
    case 'Strategic':
      // Try to match or beat player if behind
      if (aiScore < playerScore && round > 5) {
        // Slightly higher chance of better rolls when behind
        const weightedRoll = Math.random();
        if (weightedRoll < 0.3) return 6;
        if (weightedRoll < 0.5) return 5;
        return Math.ceil(Math.random() * 4);
      }
      return Math.ceil(Math.random() * 6);
    
    case 'Master':
      // More sophisticated - tries to win close games
      if (Math.abs(playerScore - aiScore) <= 1 && round > 7) {
        // In close games, slightly better odds
        const weightedRoll = Math.random();
        if (weightedRoll < 0.25) return 6;
        if (weightedRoll < 0.45) return 5;
        return Math.ceil(Math.random() * 4);
      }
      return Math.ceil(Math.random() * 6);
    
    case 'Legend':
      // Advanced strategy - considers game state
      if (round > 8) {
        const neededToWin = Math.max(0, playerScore - aiScore + 1);
        if (neededToWin > 0) {
          // Calculate minimum roll needed and weight probabilities
          const minRoll = Math.min(6, neededToWin);
          const weightedRoll = Math.random();
          if (weightedRoll < 0.4) return Math.max(minRoll, Math.ceil(Math.random() * 6));
          if (weightedRoll < 0.7) return Math.max(minRoll - 1, Math.ceil(Math.random() * 5));
        }
      }
      return Math.ceil(Math.random() * 6);
    
    default:
      return Math.ceil(Math.random() * 6);
  }
};

interface FreePlayLuckArenaProps {
  aiOpponent: string;
}

const FreePlayLuckArena: React.FC<FreePlayLuckArenaProps> = ({ aiOpponent }) => {
  const navigate = useNavigate();
  const [round, setRound] = useState(1);
  const [p1Score, setP1Score] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [banner, setBanner] = useState<string>('');
  const [animating, setAnimating] = useState(false);
  const [p1Roll, setP1Roll] = useState<number | null>(null);
  const [aiRoll, setAiRoll] = useState<number | null>(null);
  const [reveal, setReveal] = useState(false);
  const [suddenDeath, setSuddenDeath] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'player' | 'ai' | null>(null);
  const [savingResult, setSavingResult] = useState(false);
  const drumrollAudio = useRef<HTMLAudioElement | null>(null);
  const trumpetAudio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    drumrollAudio.current = new Audio(drumrollSound);
    trumpetAudio.current = new Audio(trumpetSound);
  }, []);

  const handleRoll = () => {
    if (animating) return;
    if (!suddenDeath && round > MAX_ROUNDS) return;
    if (gameOver) return;
    
    setAnimating(true);
    setBanner('Rolling...');
    drumrollAudio.current?.play();
    
    setTimeout(() => {
      // Player roll (always random for fairness)
      const p1 = Math.ceil(Math.random() * 6);
      
      // AI roll based on difficulty
      const ai = getAIDiceRoll(aiOpponent, round, p1Score, aiScore);
      
      setP1Roll(p1);
      setAiRoll(ai);
      setReveal(true);
      
      if (p1 > ai) {
        setBanner('You Win Round!');
        setP1Score(s => s + 1);
      } else if (ai > p1) {
        setBanner('AI Wins Round!');
        setAiScore(s => s + 1);
      } else {
        setBanner('Draw!');
      }
      
      setTimeout(() => {
        if (suddenDeath) {
          if (p1 !== ai) {
            setBanner(p1 > ai ? 'You Win the Duel!' : 'AI Wins the Duel!');
            setWinner(p1 > ai ? 'player' : 'ai');
            trumpetAudio.current?.play();
            setGameOver(true);
            setAnimating(false);
            saveGameResultToFirebase(p1 > ai ? 'player' : 'ai');
            return;
          } else {
            setBanner('SUDDEN DEATH — Roll Again!');
            setAnimating(false);
            return;
          }
        }
        
        setBanner('');
        setAnimating(false);
        nextRound();
      }, 1200);
    }, 1200);
  };

  const nextRound = () => {
    setRound(r => r + 1);
    setP1Roll(null);
    setAiRoll(null);
    setReveal(false);
    
    if (!suddenDeath && round === MAX_ROUNDS) {
      if (p1Score === aiScore) {
        setSuddenDeath(true);
        setBanner('SUDDEN DEATH');
      } else {
        const finalWinner = p1Score > aiScore ? 'player' : 'ai';
        setBanner(finalWinner === 'player' ? 'You Win!' : 'AI Wins!');
        setWinner(finalWinner);
        trumpetAudio.current?.play();
        setGameOver(true);
        saveGameResultToFirebase(finalWinner);
      }
    }
  };

  const saveGameResultToFirebase = async (gameWinner: 'player' | 'ai') => {
    setSavingResult(true);
    try {
      // Generate a random player ID for anonymous users
      const playerId = localStorage.getItem('playerId') || 'player_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('playerId', playerId);
      
      await saveGameResult({
        playerId,
        playerName: 'Anonymous Player',
        gameMode: 'luck',
        aiOpponent,
        playerScore: p1Score,
        aiScore: aiScore,
        winner: gameWinner,
        roundsPlayed: round
      });
    } catch (error) {
      console.error('Failed to save game result:', error);
    } finally {
      setSavingResult(false);
    }
  };

  const resetGame = () => {
    setRound(1);
    setP1Score(0);
    setAiScore(0);
    setBanner('');
    setAnimating(false);
    setP1Roll(null);
    setAiRoll(null);
    setReveal(false);
    setSuddenDeath(false);
    setGameOver(false);
    setWinner(null);
  };

  // Progress bar component
  const ProgressBar = ({ round }: { round: number }) => (
    <div className="w-full h-2 bg-gray-700 rounded-full mt-4">
      <motion.div
        initial={false}
        animate={{ width: `${((round - 1) / MAX_ROUNDS) * 100}%` }}
        className="h-full bg-blue-500"
      />
    </div>
  );

  // Dice component
  const Dice = ({ value, rolling }: { value: number | null; rolling: boolean }) => {
    if (rolling) {
      return (
        <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center animate-pulse">
          <div className="text-2xl">🎲</div>
        </div>
      );
    }
    
    if (value === null) {
      return (
        <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center">
          <div className="text-2xl">?</div>
        </div>
      );
    }
    
    return (
      <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center text-2xl font-bold text-black">
        {value}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Game Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-yellow-400 mb-2">
          {suddenDeath ? 'SUDDEN DEATH' : `Round ${round}/${MAX_ROUNDS}`}
        </h2>
        <div className="flex justify-center items-center space-x-4">
          <div className="text-green-300">AI: {aiOpponent}</div>
          <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
          <div className="text-gray-400">Best of 10</div>
        </div>
        <ProgressBar round={round} />
      </div>

      {/* Banner */}
      <AnimatePresence>
        {banner && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-12 left-1/2 -translate-x-1/2 bg-yellow-600 text-white px-8 py-3 rounded shadow text-2xl font-bold z-10"
          >
            {banner}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Arena */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center mb-12">
        {/* Player Side */}
        <div className="flex flex-col items-center">
          <div className="text-xl font-bold text-white mb-4">You</div>
          <div className="w-32 h-32 mb-4">
            <Lottie animationData={casinoIdle} loop={true} />
          </div>
          <div className="text-3xl font-bold text-green-400 mb-2">{p1Score}</div>
          <div className="text-gray-400">Score</div>
        </div>

        {/* VS & Dice */}
        <div className="flex flex-col items-center">
          <div className="text-3xl font-bold text-yellow-400 mb-6">VS</div>
          <div className="flex space-x-8 mb-6">
            <div className="text-center">
              <div className="text-gray-400 mb-2">You</div>
              <Dice value={p1Roll} rolling={animating && !reveal} />
            </div>
            <div className="text-center">
              <div className="text-gray-400 mb-2">AI</div>
              <Dice value={aiRoll} rolling={animating && !reveal} />
            </div>
          </div>
          {!gameOver && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRoll}
              disabled={animating}
              className="bg-gradient-to-r from-yellow-600 to-yellow-800 hover:from-yellow-500 hover:to-yellow-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition-all disabled:opacity-50"
            >
              {animating ? 'Rolling...' : 'Roll Dice'}
            </motion.button>
          )}
        </div>

        {/* AI Side */}
        <div className="flex flex-col items-center">
          <div className="text-xl font-bold text-white mb-4">AI</div>
          <div className="w-32 h-32 mb-4">
            <Lottie animationData={reveal && (p1Score > aiScore || aiScore > p1Score) ? casinoWin : casinoIdle} loop={true} />
          </div>
          <div className="text-3xl font-bold text-red-400 mb-2">{aiScore}</div>
          <div className="text-gray-400">Score</div>
        </div>
      </div>

      {/* Game Over Screen */}
      {gameOver && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center bg-gray-800 bg-opacity-80 rounded-xl p-8 border border-green-700 mb-8"
        >
          <h2 className="text-4xl font-bold mb-4">
            {winner === 'player' ? (
              <span className="text-green-400">🎉 You Win! 🎉</span>
            ) : (
              <span className="text-red-400">😞 AI Wins! 😞</span>
            )}
          </h2>
          <p className="text-xl text-gray-300 mb-2">
            Final Score: You {p1Score} - {aiScore} AI
          </p>
          <p className="text-lg text-gray-400 mb-6">
            {winner === 'player' 
              ? 'Congratulations on your victory!' 
              : 'Better luck next time!'}
          </p>
          {savingResult && (
            <div className="text-yellow-400 mb-4">Saving your result...</div>
          )}
          <div className="flex justify-center space-x-4">
            <button
              onClick={() => navigate('/home')}
              className="bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              Back to Home
            </button>
            <button
              onClick={resetGame}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              Play Again
            </button>
            <button
              onClick={() => window.location.reload()}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              New Opponent
            </button>
          </div>
        </motion.div>
      )}

      {/* Game Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-800 bg-opacity-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-400">{p1Score}</div>
          <div className="text-gray-400">Your Wins</div>
        </div>
        <div className="bg-gray-800 bg-opacity-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-yellow-400">{round - 1}</div>
          <div className="text-gray-400">Rounds Played</div>
        </div>
        <div className="bg-gray-800 bg-opacity-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-red-400">{aiScore}</div>
          <div className="text-gray-400">AI Wins</div>
        </div>
      </div>
    </div>
  );
};

export default FreePlayLuckArena;