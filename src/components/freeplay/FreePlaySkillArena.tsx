import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import gladiatorIdle from '../../assets/gladiator-idle.json';
import gladiatorAttack from '../../assets/gladiator-attack.json';
import attackSound from '../../assets/attack.mp3';
import drumrollSound from '../../assets/drumroll.mp3';
import trumpetSound from '../../assets/trumpet.mp3';
import { saveGameResult } from '../../services/firebase';
import { useNavigate } from 'react-router-dom';

const RPS = ['Rock', 'Paper', 'Scissors'] as const;
type RPSMove = typeof RPS[number];

function getWinner(p1: RPSMove, p2: RPSMove): 0 | 1 | -1 {
  if (p1 === p2) return 0;
  if (
    (p1 === 'Rock' && p2 === 'Scissors') ||
    (p1 === 'Paper' && p2 === 'Rock') ||
    (p1 === 'Scissors' && p2 === 'Paper')
  ) return 1;
  return -1;
}

// AI strategies
const getAIMove = (difficulty: string, playerHistory: RPSMove[]): RPSMove => {
  switch (difficulty) {
    case 'Random':
      return RPS[Math.floor(Math.random() * RPS.length)];
    
    case 'Strategic':
      // Simple counter-strategy - counter what player played most
      if (playerHistory.length === 0) return RPS[Math.floor(Math.random() * RPS.length)];
      
      const moveCounts = {
        Rock: 0,
        Paper: 0,
        Scissors: 0
      };
      
      playerHistory.forEach(move => {
        moveCounts[move]++;
      });
      
      // Find most played move
      const mostPlayed = Object.keys(moveCounts).reduce((a, b) => 
        moveCounts[a as RPSMove] > moveCounts[b as RPSMove] ? a : b
      ) as RPSMove;
      
      // Counter it
      if (mostPlayed === 'Rock') return 'Paper';
      if (mostPlayed === 'Paper') return 'Scissors';
      return 'Rock';
    
    case 'Master':
      // More sophisticated - look for patterns
      if (playerHistory.length < 2) return RPS[Math.floor(Math.random() * RPS.length)];
      
      // Try to predict next move based on last move
      const lastMove = playerHistory[playerHistory.length - 1];
      const secondLastMove = playerHistory[playerHistory.length - 2];
      
      // If same move twice, likely to change
      if (lastMove === secondLastMove) {
        const options = RPS.filter(move => move !== lastMove);
        return options[Math.floor(Math.random() * options.length)];
      }
      
      // Otherwise use strategic approach
      return getAIMove('Strategic', playerHistory);
    
    case 'Legend':
      // Advanced pattern recognition
      if (playerHistory.length < 3) return getAIMove('Master', playerHistory);
      
      // Look for 2-move patterns
      const lastTwo = playerHistory.slice(-2).join('-');
      const patternCounts: Record<string, number> = {};
      
      for (let i = 0; i < playerHistory.length - 1; i++) {
        const pattern = playerHistory.slice(i, i + 2).join('-');
        patternCounts[pattern] = (patternCounts[pattern] || 0) + 1;
      }
      
      // If we've seen this pattern before, predict what usually comes next
      if (patternCounts[lastTwo] && patternCounts[lastTwo] > 1) {
        const nextMoves: RPSMove[] = [];
        for (let i = 0; i < playerHistory.length - 1; i++) {
          const pattern = playerHistory.slice(i, i + 2).join('-');
          if (pattern === lastTwo && i + 2 < playerHistory.length) {
            nextMoves.push(playerHistory[i + 2]);
          }
        }
        
        if (nextMoves.length > 0) {
          // Counter the most likely next move
          const likelyMove = nextMoves[Math.floor(Math.random() * nextMoves.length)];
          if (likelyMove === 'Rock') return 'Paper';
          if (likelyMove === 'Paper') return 'Scissors';
          return 'Rock';
        }
      }
      
      return getAIMove('Master', playerHistory);
    
    default:
      return RPS[Math.floor(Math.random() * RPS.length)];
  }
};

interface FreePlaySkillArenaProps {
  aiOpponent: string;
}

const FreePlaySkillArena: React.FC<FreePlaySkillArenaProps> = ({ aiOpponent }) => {
  const navigate = useNavigate();
  const [round, setRound] = useState(1);
  const [p1Health, setP1Health] = useState(3);
  const [aiHealth, setAiHealth] = useState(3);
  const [banner, setBanner] = useState<string>('');
  const [p1Move, setP1Move] = useState<RPSMove | null>(null);
  const [aiMove, setAiMove] = useState<RPSMove | null>(null);
  const [reveal, setReveal] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'player' | 'ai' | null>(null);
  const [playerHistory, setPlayerHistory] = useState<RPSMove[]>([]);
  const [savingResult, setSavingResult] = useState(false);
  const attackAudio = useRef<HTMLAudioElement | null>(null);
  const drumrollAudio = useRef<HTMLAudioElement | null>(null);
  const trumpetAudio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    attackAudio.current = new Audio(attackSound);
    drumrollAudio.current = new Audio(drumrollSound);
    trumpetAudio.current = new Audio(trumpetSound);
  }, []);

  const handleMove = (move: RPSMove) => {
    if (animating || gameOver) return;
    
    setP1Move(move);
    setPlayerHistory(prev => [...prev, move]);
    
    // AI makes its move
    const aiMove = getAIMove(aiOpponent, playerHistory);
    setAiMove(aiMove);
  };

  const handleReveal = () => {
    if (!p1Move || !aiMove || animating) return;
    
    setReveal(true);
    setAnimating(true);
    setBanner('Revealing Moves...');
    drumrollAudio.current?.play();
    
    setTimeout(() => {
      const winner = getWinner(p1Move, aiMove);
      
      if (winner === 1) {
        setBanner('You Attack!');
        attackAudio.current?.play();
        setTimeout(() => {
          setAiHealth(h => Math.max(0, h - 1));
          setBanner('');
          setAnimating(false);
          nextRound();
        }, 1200);
      } else if (winner === -1) {
        setBanner('AI Attacks!');
        attackAudio.current?.play();
        setTimeout(() => {
          setP1Health(h => Math.max(0, h - 1));
          setBanner('');
          setAnimating(false);
          nextRound();
        }, 1200);
      } else {
        setBanner('Draw!');
        setTimeout(() => {
          setBanner('');
          setAnimating(false);
          nextRound();
        }, 1000);
      }
    }, 1200);
  };

  const nextRound = () => {
    // Check for game over
    if (p1Health === 0) {
      setBanner('AI Wins!');
      setWinner('ai');
      setGameOver(true);
      trumpetAudio.current?.play();
      saveGameResultToFirebase('ai');
      return;
    }
    
    if (aiHealth === 0) {
      setBanner('You Win!');
      setWinner('player');
      setGameOver(true);
      trumpetAudio.current?.play();
      saveGameResultToFirebase('player');
      return;
    }
    
    setRound(r => r + 1);
    setP1Move(null);
    setAiMove(null);
    setReveal(false);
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
        gameMode: 'skill',
        aiOpponent,
        playerScore: gameWinner === 'player' ? 3 : (3 - aiHealth),
        aiScore: gameWinner === 'ai' ? 3 : (3 - p1Health),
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
    setP1Health(3);
    setAiHealth(3);
    setBanner('');
    setP1Move(null);
    setAiMove(null);
    setReveal(false);
    setAnimating(false);
    setGameOver(false);
    setWinner(null);
    setPlayerHistory([]);
  };

  const handleBackToHome = () => {
    navigate('/home');
  };

  // Health bar component
  const HealthBar = ({ health, maxHealth, color }: { health: number; maxHealth: number; color: string }) => (
    <div className="w-full h-4 bg-gray-700 rounded-full overflow-hidden">
      <motion.div
        initial={false}
        animate={{ width: `${(health / maxHealth) * 100}%` }}
        className={`h-full ${color}`}
      />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      {/* Game Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-yellow-400 mb-2">Round {round}</h2>
        <div className="flex justify-center items-center space-x-4">
          <div className="text-green-300">AI: {aiOpponent}</div>
          <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
          <div className="text-gray-400">First to 3 wins</div>
        </div>
      </div>

      {/* Banner */}
      <AnimatePresence>
        {banner && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-12 left-1/2 -translate-x-1/2 bg-blue-700 text-white px-8 py-3 rounded shadow text-2xl font-bold z-10"
          >
            {banner}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Arena */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center mb-12">
        {/* Player Side */}
        <div className="flex flex-col items-center">
          <div className="text-xl font-bold text-white mb-2">You</div>
          <div className="w-24 h-24 mb-4">
            <Lottie animationData={reveal && p1Move ? gladiatorAttack : gladiatorIdle} loop={true} />
          </div>
          <HealthBar health={p1Health} maxHealth={3} color="bg-green-500" />
          <div className="text-white mt-2">{p1Health}/3</div>
        </div>

        {/* VS */}
        <div className="text-center">
          <div className="text-3xl font-bold text-yellow-400 mb-4">VS</div>
          <div className="text-gray-400 text-sm">AI Opponent</div>
          <div className="text-green-300 font-bold">{aiOpponent}</div>
        </div>

        {/* AI Side */}
        <div className="flex flex-col items-center">
          <div className="text-xl font-bold text-white mb-2">AI</div>
          <div className="w-24 h-24 mb-4">
            <Lottie animationData={reveal && aiMove ? gladiatorAttack : gladiatorIdle} loop={true} />
          </div>
          <HealthBar health={aiHealth} maxHealth={3} color="bg-red-500" />
          <div className="text-white mt-2">{aiHealth}/3</div>
        </div>
      </div>

      {/* Move Selection */}
      {!gameOver && (
        <div className="mb-12">
          <h3 className="text-xl font-bold text-green-300 text-center mb-6">Choose Your Move</h3>
          <div className="flex justify-center space-x-6">
            {RPS.map((move) => (
              <motion.button
                key={move}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleMove(move)}
                disabled={p1Move !== null || animating}
                className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold transition-all ${
                  p1Move === move
                    ? 'bg-yellow-500 text-black ring-4 ring-yellow-300'
                    : 'bg-gray-800 text-white hover:bg-gray-700'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {move === 'Rock' && '✊'}
                {move === 'Paper' && '✋'}
                {move === 'Scissors' && '✌️'}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Reveal Button */}
      {p1Move && aiMove && !reveal && !gameOver && (
        <div className="text-center mb-12">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleReveal}
            className="bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-all"
          >
            Reveal Moves
          </motion.button>
        </div>
      )}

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
          <p className="text-xl text-gray-300 mb-6">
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

      {/* Move History */}
      {playerHistory.length > 0 && (
        <div className="bg-gray-800 bg-opacity-50 rounded-xl p-6 border border-green-700">
          <h3 className="text-xl font-bold text-green-300 mb-4">Your Move History</h3>
          <div className="flex flex-wrap gap-2">
            {playerHistory.map((move, index) => (
              <div 
                key={index} 
                className="bg-gray-700 text-white px-3 py-1 rounded"
              >
                {move}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FreePlaySkillArena;