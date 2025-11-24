import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';
import { useMatchmaking } from '../../utils/anchor';
import { recordEvent, finalizeMatch } from '../../utils/gameEvents';
import StakeTokens from '../StakeTokens';

// Game constants
const GRID_SIZE = 15;
const CELL_SIZE = 25;
const INITIAL_SPEED = 100;
const MIN_SPEED = 50;
const SPEED_DECREMENT = 5;
const WINNING_SCORE = 10;
const MIN_STAKE_AMOUNT = 0.1;

// Types
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Position = { x: number; y: number };
type GameStatus = 'waiting' | 'staking' | 'playing' | 'paused' | 'game-over' | 'won' | 'suddenDeath';

const Snake: React.FC = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const { createMatch, matches, loading } = useMatchmaking();
  
  // Game state
  const [gameStatus, setGameStatus] = useState<GameStatus>('waiting');
  const [showSuddenDeath, setShowSuddenDeath] = useState(false);
  const [snake, setSnake] = useState<Position[]>([{ x: Math.floor(GRID_SIZE / 2), y: Math.floor(GRID_SIZE / 2) }]);
  const [food, setFood] = useState<Position>({ x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [nextDirection, setNextDirection] = useState<Direction>('RIGHT');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [timeLeft, setTimeLeft] = useState(90); // 90 seconds timer
  const [stakeAmount, setStakeAmount] = useState<number | null>(null);
  const [escrowAccount, setEscrowAccount] = useState<string | null>(null);
  
  // Refs
  const gameLoopRef = useRef<NodeJS.Timeout | number | null>(null);
  const directionRef = useRef<Direction>(direction);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | number | null>(null);

  // Generate random food position
  const generateFood = useCallback((): Position => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    
    // Make sure food doesn't appear on snake
    const isOnSnake = snake.some(segment => 
      segment.x === newFood.x && segment.y === newFood.y
    );
    
    if (isOnSnake) {
      return generateFood();
    }
    
    return newFood;
  }, [snake]);

  // Initialize game
  const initializeGame = useCallback(() => {
    setGameStatus('staking');
  }, []);

  // Handle stake confirmation
  const handleStake = useCallback(async (amount: number) => {
    try {
      setStakeAmount(amount);
      // In a real implementation, you would create a proper escrow account
      // For demo purposes, we'll use a mock escrow account
      const mockEscrowAccount = 'escrow' + Date.now();
      setEscrowAccount(mockEscrowAccount);
      
      // Create match with stake
      const result = await createMatch('snake', amount);
      console.log('Match created:', result);
      setGameStatus('playing');
      
      // Reset game state
      setSnake([{ x: Math.floor(GRID_SIZE / 2), y: Math.floor(GRID_SIZE / 2) }]);
      setFood(generateFood());
      setDirection('RIGHT');
      setNextDirection('RIGHT');
      directionRef.current = 'RIGHT';
      setScore(0);
      setSpeed(INITIAL_SPEED);
      setTimeLeft(90);
    } catch (error) {
      console.error('Error creating match:', error);
      alert('Failed to create match. Please try again.');
      setGameStatus('waiting');
    }
  }, [createMatch, generateFood]);

  // Handle keyboard input
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameStatus !== 'playing') return;
    
    switch (e.key) {
      case 'ArrowUp':
        if (directionRef.current !== 'DOWN') setNextDirection('UP');
        break;
      case 'ArrowDown':
        if (directionRef.current !== 'UP') setNextDirection('DOWN');
        break;
      case 'ArrowLeft':
        if (directionRef.current !== 'RIGHT') setNextDirection('LEFT');
        break;
      case 'ArrowRight':
        if (directionRef.current !== 'LEFT') setNextDirection('RIGHT');
        break;
      case ' ':
        setGameStatus(prev => prev === 'playing' ? 'paused' : 'playing');
        break;
    }
  }, [gameStatus]);

  // Handle touch swipe for mobile
  const handleTouchStart = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    handleTouchStart.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    };
  }, []);

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!handleTouchStart.current || gameStatus !== 'playing') return;
    
    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY
    };
    
    const dx = touchEnd.x - handleTouchStart.current.x;
    const dy = touchEnd.y - handleTouchStart.current.y;
    
    // Determine swipe direction based on greatest movement
    if (Math.abs(dx) > Math.abs(dy)) {
      // Horizontal swipe
      if (dx > 0 && directionRef.current !== 'LEFT') {
        setNextDirection('RIGHT');
      } else if (dx < 0 && directionRef.current !== 'RIGHT') {
        setNextDirection('LEFT');
      }
    } else {
      // Vertical swipe
      if (dy > 0 && directionRef.current !== 'UP') {
        setNextDirection('DOWN');
      } else if (dy < 0 && directionRef.current !== 'DOWN') {
        setNextDirection('UP');
      }
    }
    
    handleTouchStart.current = null;
  }, [gameStatus]);

  // Game loop
  const gameLoop = useCallback(() => {
    if (gameStatus !== 'playing') return;
    
    setDirection(nextDirection);
    directionRef.current = nextDirection;
    
    setSnake(prevSnake => {
      const head = { ...prevSnake[0] };
      
      // Move head based on direction
      switch (nextDirection) {
        case 'UP':
          head.y -= 1;
          break;
        case 'DOWN':
          head.y += 1;
          break;
        case 'LEFT':
          head.x -= 1;
          break;
        case 'RIGHT':
          head.x += 1;
          break;
      }
      
      // Check wall collision
      if (
        head.x < 0 || 
        head.x >= GRID_SIZE || 
        head.y < 0 || 
        head.y >= GRID_SIZE
      ) {
        setGameStatus('game-over');
        return prevSnake;
      }
      
      // Check self collision
      if (prevSnake.some((segment, index) => 
        index > 0 && segment.x === head.x && segment.y === head.y
      )) {
        setGameStatus('game-over');
        return prevSnake;
      }
      
      const newSnake = [head, ...prevSnake];
      
      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        // Increase score
        const newScore = score + 1;
        setScore(newScore);
        
        // Update high score
        if (newScore > highScore) {
          setHighScore(newScore);
        }
        
        // Generate new food
        setFood(generateFood());
        
        // Increase speed
        if (speed > MIN_SPEED) {
          setSpeed(prev => Math.max(MIN_SPEED, prev - SPEED_DECREMENT));
        }
        
        // Check win condition
        if (newScore >= WINNING_SCORE) {
          setGameStatus('won');
        }
        
        // Record event
        recordEvent(matchId || 'snake', { 
          type: 'food_collected',
          timestamp: Date.now(),
          data: {
            position: food,
            score: newScore
          }
        });
      } else {
        // Remove tail if no food was eaten
        newSnake.pop();
      }
      
      return newSnake;
    });
  }, [food, gameStatus, generateFood, matchId, nextDirection, recordEvent, score, highScore, speed]);

  // Timer
  useEffect(() => {
    if (gameStatus === 'playing' || gameStatus === 'suddenDeath') {
      if (timerRef.current) {
        clearInterval(timerRef.current as number);
      }
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            if (timerRef.current) {
              clearInterval(timerRef.current as number);
              timerRef.current = null;
            }
            
            if (gameStatus === 'suddenDeath') {
              // End sudden death round
              setGameStatus('game-over');
              
              // Determine winner and finalize match
              if (publicKey) {
                // In a real implementation, you would compare scores with opponent
                // For now, we'll assume the player wins sudden death
                if (stakeAmount && escrowAccount) {
                  finalizeMatch(
                    matchId || 'snake', 
                    publicKey, 
                    stakeAmount, 
                    escrowAccount
                  );
                }
                navigate('/home');
              }
            } else {
              setGameStatus('game-over');
            }
            
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current as number);
      }
    }
  }, [gameStatus, publicKey, matchId, stakeAmount, escrowAccount, navigate]);

  // Game loop effect
  useEffect(() => {
    if (gameStatus === 'playing') {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current as number);
      }
      gameLoopRef.current = setInterval(gameLoop, speed);
    }
    
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current as number);
      }
    };
  }, [gameLoop, gameStatus, speed]);

  // Keyboard event listeners
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Check for tie and trigger sudden death automatically
  useEffect(() => {
    if ((gameStatus === 'game-over' || gameStatus === 'won') && score === 0) { // Adjust tie condition as needed
      // Show sudden death overlay for 3 seconds then start
      setShowSuddenDeath(true);
      const timer = setTimeout(() => {
        setShowSuddenDeath(false);
        handleSuddenDeath();
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [gameStatus, score]);

  // Handle game over
  useEffect(() => {
    if (gameStatus === 'game-over' || gameStatus === 'won') {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current as number);
      }
      if (timerRef.current) {
        clearInterval(timerRef.current as number);
      }
      
      // Record final score
      recordEvent(matchId || 'snake', { 
        type: 'game_over',
        timestamp: Date.now(),
        data: {
          score: score,
          status: gameStatus
        }
      });
    }
  }, [gameStatus, matchId, recordEvent, score]);

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Handle finalization
  const handleFinalize = useCallback(async () => {
    if (publicKey && stakeAmount && escrowAccount) {
      try {
        // In a real implementation, the winner would be determined by the game logic
        // For this demo, we'll assume the current player is the winner
        await finalizeMatch(
          matchId || 'snake', 
          publicKey, 
          stakeAmount, 
          escrowAccount,
          connection,
          sendTransaction
        );
        navigate('/home');
      } catch (error) {
        console.error('Error finalizing match:', error);
        alert('Failed to finalize match. Please try again.');
      }
    }
  }, [finalizeMatch, matchId, navigate, publicKey, stakeAmount, escrowAccount, connection, sendTransaction]);

  // Handle sudden death
  const handleSuddenDeath = useCallback(() => {
    // Set game state to sudden death
    setGameStatus('suddenDeath');
    setScore(0); // Reset score for sudden death
    setHighScore(0);
    
    // Reset snake to center of new grid
    const initialSnake = [{ x: Math.floor(GRID_SIZE / 2), y: Math.floor(GRID_SIZE / 2) }];
    setSnake(initialSnake);
    setDirection('RIGHT');
    setNextDirection('RIGHT');
    
    // Generate new food
    setFood(generateFood());
    
    // Record sudden death event
    recordEvent(matchId || 'snake', { 
      type: 'sudden_death_start',
      timestamp: Date.now(),
      data: {}
    });
    
    // Start game after a short delay
    setTimeout(() => {
      setGameStatus('playing');
    }, 2000);
  }, [matchId, recordEvent, generateFood]);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Game Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-green-700">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <h1 className="text-3xl font-bold text-green-400">🐍 Solana Snake</h1>
            <div className="flex flex-wrap gap-4">
              <div className="bg-gray-700 px-4 py-2 rounded-lg">
                <span className="text-gray-400">Time: </span>
                <span className={`font-bold ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
              <div className="bg-gray-700 px-4 py-2 rounded-lg">
                <span className="text-gray-400">Score: </span>
                <span className="font-bold text-yellow-400">{score}</span>
              </div>
              <div className="bg-gray-700 px-4 py-2 rounded-lg">
                <span className="text-gray-400">High: </span>
                <span className="font-bold text-purple-400">{highScore}</span>
              </div>
              {stakeAmount && (
                <div className="bg-gray-700 px-4 py-2 rounded-lg">
                  <span className="text-gray-400">Stake: </span>
                  <span className="font-bold text-blue-400">{stakeAmount} TEST</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Player Info */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-800 rounded-lg p-4 border border-blue-700">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                <span className="font-bold">P1</span>
              </div>
              <div>
                <h3 className="font-bold">You</h3>
                <p className="text-sm text-gray-400">Connected Wallet</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-red-700">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center mr-3">
                <span className="font-bold">P2</span>
              </div>
              <div>
                <h3 className="font-bold">Opponent</h3>
                <p className="text-sm text-gray-400">Waiting...</p>
              </div>
            </div>
          </div>
        </div>

        {/* Game Area */}
        <div className="relative bg-gray-800 rounded-lg border-2 border-dashed border-green-600 overflow-hidden mb-6"
             style={{ 
               height: GRID_SIZE * CELL_SIZE + 20,
               maxWidth: '100%',
               aspectRatio: '1/1'
             }}
             ref={gameAreaRef}
             onTouchStart={onTouchStart}
             onTouchEnd={onTouchEnd}>
          
          {/* Game Grid */}
          <div 
            className="grid gap-0 relative w-full h-full"
            style={{ 
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
            }}
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
              const x = index % GRID_SIZE;
              const y = Math.floor(index / GRID_SIZE);
              const isSnake = snake.some(segment => segment.x === x && segment.y === y);
              const isHead = snake[0]?.x === x && snake[0]?.y === y;
              const isFood = food.x === x && food.y === y;
              
              return (
                <div
                  key={index}
                  className={`
                    border border-gray-700
                    ${isHead ? 'bg-green-500' : ''}
                    ${isSnake && !isHead ? 'bg-green-400' : ''}
                    ${isFood ? 'bg-yellow-400 flex items-center justify-center' : ''}
                    ${!isSnake && !isFood ? 'bg-gray-900' : ''}
                  `}
                >
                  {isFood && (
                    <motion.div
                      className="text-black text-lg flex items-center justify-center w-full h-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                      ◎
                    </motion.div>
                  )}
                  {isHead && (
                    <div className="w-full h-full flex items-center justify-center text-black font-bold">
                      ●
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Game Overlays */}
          {gameStatus === 'waiting' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-80 z-20">
              <h2 className="text-3xl font-bold mb-4 text-green-400">🐍 Solana Snake</h2>
              <p className="text-gray-300 mb-2">Eat the TEST coins (◎) to grow!</p>
              <p className="text-gray-300 mb-6">First to {WINNING_SCORE} points wins!</p>
              <button 
                onClick={initializeGame}
                className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded-lg text-xl transition-colors"
              >
                START GAME
              </button>
              <p className="text-gray-400 mt-4 text-sm">Use arrow keys or swipe to control</p>
            </div>
          )}

          {gameStatus === 'staking' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80 z-20 p-4">
              <StakeTokens 
                onStake={handleStake}
                onCancel={() => setGameStatus('waiting')}
                minStake={MIN_STAKE_AMOUNT}
              />
            </div>
          )}

          {gameStatus === 'paused' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-70 z-20">
              <h2 className="text-3xl font-bold mb-4 text-yellow-400">⏸️ Game Paused</h2>
              <button 
                onClick={() => setGameStatus('playing')}
                className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-6 rounded-lg transition-colors"
              >
                RESUME
              </button>
            </div>
          )}

          {(gameStatus === 'game-over' || gameStatus === 'won') && !showSuddenDeath && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-80 z-20">
              <h2 className="text-4xl font-bold mb-2">
                {gameStatus === 'won' ? (
                  <span className="text-yellow-400">🏆 You Win!</span>
                ) : (
                  <span className="text-red-400">💀 Game Over!</span>
                )}
              </h2>
              <p className="text-2xl mb-2">Final Score: <span className="font-bold text-yellow-400">{score}</span></p>
              <p className="text-gray-300 mb-6">
                {gameStatus === 'won' 
                  ? 'Congratulations! You reached the winning score!' 
                  : 'Your snake hit a wall or itself!'}
              </p>
              
              {/* Check for tie and show sudden death option */}
              {score === 0 && gameStatus === 'game-over' ? ( // Assuming 0 means tie - adjust logic as needed
                <div className="text-center">
                  <p className="text-xl text-yellow-400 mb-4">Scores are tied! Starting sudden death...</p>
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-yellow-500 mx-auto"></div>
                </div>
              ) : (
                <div className="flex space-x-4">
                  <button 
                    onClick={() => navigate('/home')}
                    className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                  >
                    Back to Home
                  </button>
                  <button 
                    onClick={handleFinalize}
                    className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                  >
                    Finalize Match
                  </button>
                </div>
              )}
            </div>
          )}
          
          {showSuddenDeath && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-90 z-30">
              <motion.h2 
                className="text-5xl font-bold mb-6 text-yellow-400"
                animate={{ 
                  scale: [1, 1.1, 1],
                  textShadow: [
                    '0 0 10px #00ff00',
                    '0 0 20px #00ff00',
                    '0 0 10px #00ff00'
                  ]
                }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              >
                🔥 SUDDEN DEATH 🔥
              </motion.h2>
              <p className="text-2xl text-gray-300">First to score wins!</p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 mb-6">
          <h3 className="text-xl font-bold mb-3 text-green-400">Controls</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-bold mb-2">Keyboard</h4>
              <ul className="list-disc pl-5 space-y-1 text-gray-300">
                <li>Arrow Keys: Move snake</li>
                <li>Space: Pause/Resume</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-2">Touch</h4>
              <ul className="list-disc pl-5 space-y-1 text-gray-300">
                <li>Swipe: Change direction</li>
                <li>Two fingers: Pause/Resume</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Game Instructions */}
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <h3 className="text-xl font-bold mb-2 text-green-400">How to Play</h3>
          <ul className="list-disc pl-5 space-y-1 text-gray-300">
            <li>Eat TEST coins (◎) to increase your score and grow your snake</li>
            <li>Avoid hitting walls or your own body</li>
            <li>First player to reach {WINNING_SCORE} points wins</li>
            <li>If time runs out, the player with the higher score wins</li>
            <li>Game speeds up as you eat more coins!</li>
            <li><strong>Stake TEST tokens to play - winner takes all!</strong></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Snake;