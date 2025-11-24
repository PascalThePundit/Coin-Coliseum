import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion, AnimatePresence } from 'framer-motion';

type GameObjectType = 'fruit' | 'bomb';
type GameStatus = 'waiting' | 'playing' | 'round-active' | 'round-result' | 'game-over' | 'won';

interface GameObject {
  id: number;
  type: GameObjectType;
  x: number;
  y: number;
  sliced: boolean;
}

const FruitSlice: React.FC = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { publicKey } = useWallet();
  
  // Game state
  const [gameStatus, setGameStatus] = useState<GameStatus>('waiting');
  const [player1Score, setPlayer1Score] = useState(0);
  const [player2Score, setPlayer2Score] = useState(0);
  const [currentObject, setCurrentObject] = useState<GameObject | null>(null);
  const [swordPosition, setSwordPosition] = useState({ x: 0, y: 0 });
  const [swordAngle, setSwordAngle] = useState(0);
  const [isSwinging, setIsSwinging] = useState(false);
  const [hitEffects, setHitEffects] = useState<{id: number, x: number, y: number, type: GameObjectType, success: boolean}[]>([]);
  const [timeLeft, setTimeLeft] = useState(30); // Round timer
  const [round, setRound] = useState(1);
  
  // Refs
  const nextId = useRef(1);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const roundTimerRef = useRef<NodeJS.Timeout | number | null>(null);
  const cleanupRef = useRef<NodeJS.Timeout | number | null>(null);

  // Initialize game
  const initializeGame = useCallback(() => {
    setPlayer1Score(0);
    setPlayer2Score(0);
    setRound(1);
    setTimeLeft(30);
    setGameStatus('playing');
  }, []);

  // Spawn a new object
  const spawnObject = useCallback(() => {
    if (!gameAreaRef.current) return;
    
    const gameArea = gameAreaRef.current;
    const gameWidth = gameArea.clientWidth;
    const gameHeight = gameArea.clientHeight;
    
    // Randomly decide if it's a fruit (70%) or bomb (30%)
    const isFruit = Math.random() < 0.7;
    const type = isFruit ? 'fruit' : 'bomb';
    
    // Position in the center area
    const x = gameWidth / 2 - 30 + (Math.random() * 60);
    const y = gameHeight / 2 - 30 + (Math.random() * 60);
    
    const newObject: GameObject = {
      id: nextId.current++,
      type,
      x,
      y,
      sliced: false
    };
    
    setCurrentObject(newObject);
    setGameStatus('round-active');
    setTimeLeft(30);
  }, []);

  // Start a new round
  const startRound = useCallback(() => {
    if (player1Score >= 10 || player2Score >= 10) {
      setGameStatus(player1Score >= 10 ? 'won' : 'game-over');
      return;
    }
    
    setRound(prev => prev + 1);
    spawnObject();
  }, [player1Score, player2Score, spawnObject]);

  // Handle mouse move for sword positioning
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!gameAreaRef.current || gameStatus !== 'round-active') return;
    
    const gameArea = gameAreaRef.current;
    const rect = gameArea.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setSwordPosition({ x, y });
    
    // Calculate angle based on mouse position relative to center
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const angle = Math.atan2(y - centerY, x - centerX) * 180 / Math.PI;
    setSwordAngle(angle);
  }, [gameStatus]);

  // Handle touch move for mobile
  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (!gameAreaRef.current || gameStatus !== 'round-active') return;
    
    const gameArea = gameAreaRef.current;
    const rect = gameArea.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const y = e.touches[0].clientY - rect.top;
    
    setSwordPosition({ x, y });
    
    // Calculate angle based on touch position relative to center
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const angle = Math.atan2(y - centerY, x - centerX) * 180 / Math.PI;
    setSwordAngle(angle);
  }, [gameStatus]);

  // Handle slice action
  const handleSlice = useCallback(() => {
    if (gameStatus !== 'round-active' || !currentObject || isSwinging) return;
    
    setIsSwinging(true);
    
    // Check if we hit the object
    const swordRange = 100;
    const distance = Math.sqrt(
      Math.pow(swordPosition.x - currentObject.x, 2) + 
      Math.pow(swordPosition.y - currentObject.y, 2)
    );
    
    const hit = distance < swordRange;
    
    if (hit && !currentObject.sliced) {
      // Mark object as sliced
      const slicedObject = { ...currentObject, sliced: true };
      setCurrentObject(slicedObject);
      
      // Add hit effect
      setHitEffects(prev => [...prev, { 
        id: Date.now(), 
        x: currentObject.x, 
        y: currentObject.y, 
        type: currentObject.type,
        success: true
      }]);
      
      // Update score
      if (currentObject.type === 'fruit') {
        setPlayer1Score(prev => prev + 1);
      } else {
        setPlayer1Score(prev => Math.max(0, prev - 1));
      }
      
      // Show result and move to next round
      setGameStatus('round-result');
      setTimeout(() => {
        setCurrentObject(null);
        setGameStatus('playing');
        setTimeout(startRound, 1500);
      }, 1500);
    } else if (!hit) {
      // Miss effect
      setHitEffects(prev => [...prev, { 
        id: Date.now(), 
        x: swordPosition.x, 
        y: swordPosition.y, 
        type: 'fruit', // Default for miss
        success: false
      }]);
    }
    
    // Reset swing animation
    setTimeout(() => setIsSwinging(false), 300);
  }, [currentObject, gameStatus, isSwinging, startRound, swordPosition.x, swordPosition.y]);

  // Round timer
  useEffect(() => {
    if (gameStatus === 'round-active') {
      if (roundTimerRef.current) {
        clearInterval(roundTimerRef.current as number);
      }
      roundTimerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Time's up, move to next round
            if (roundTimerRef.current) {
              clearInterval(roundTimerRef.current as number);
              roundTimerRef.current = null;
            }
            setGameStatus('round-result');
            setTimeout(() => {
              setCurrentObject(null);
              setGameStatus('playing');
              setTimeout(startRound, 1500);
            }, 1500);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (roundTimerRef.current) {
        clearInterval(roundTimerRef.current as number);
      }
    };
  }, [gameStatus, startRound]);

  // Clean up hit effects
  useEffect(() => {
    if (cleanupRef.current) {
      clearInterval(cleanupRef.current as number);
    }
    cleanupRef.current = setInterval(() => {
      setHitEffects(prev => prev.slice(-5)); // Keep only last 5 effects
    }, 1000);
    
    return () => {
      if (cleanupRef.current) {
        clearInterval(cleanupRef.current as number);
      }
    };
  }, []);

  // Format time
  const formatTime = (seconds: number) => {
    return `${seconds}`;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Game Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-green-700">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <h1 className="text-3xl font-bold text-pink-400">🔪 Fruit Slice</h1>
            <div className="flex flex-wrap gap-4">
              <div className="bg-gray-700 px-4 py-2 rounded-lg">
                <span className="text-gray-400">Round: </span>
                <span className="font-bold text-yellow-400">{round}</span>
              </div>
              <div className="bg-gray-700 px-4 py-2 rounded-lg">
                <span className="text-gray-400">Time: </span>
                <span className={`font-bold ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-pink-400'}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Score Board */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-800 rounded-lg p-4 border border-blue-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                  <span className="font-bold">P1</span>
                </div>
                <div>
                  <h3 className="font-bold">You</h3>
                  <p className="text-sm text-gray-400">Connected Wallet</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-yellow-400">{player1Score}</p>
                <p className="text-sm text-gray-400">Points</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-red-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center mr-3">
                  <span className="font-bold">P2</span>
                </div>
                <div>
                  <h3 className="font-bold">Opponent</h3>
                  <p className="text-sm text-gray-400">Waiting...</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-yellow-400">{player2Score}</p>
                <p className="text-sm text-gray-400">Points</p>
              </div>
            </div>
          </div>
        </div>

        {/* Game Area */}
        <div 
          className="relative bg-gradient-to-br from-purple-900 to-pink-900 rounded-lg border-2 border-dashed border-pink-600 overflow-hidden mb-6 cursor-crosshair"
          style={{ height: '70vh' }}
          ref={gameAreaRef}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          onClick={handleSlice}
        >
          {/* Game Objects */}
          <AnimatePresence>
            {currentObject && !currentObject.sliced && (
              <motion.div
                key={currentObject.id}
                className={`absolute w-16 h-16 rounded-full flex items-center justify-center cursor-pointer select-none ${
                  currentObject.type === 'fruit' 
                    ? 'bg-red-500 border-4 border-red-300' 
                    : 'bg-gray-800 border-4 border-gray-600'
                }`}
                style={{ left: currentObject.x - 32, top: currentObject.y - 32 }}
                initial={{ scale: 0, rotate: 0 }}
                animate={{ scale: 1, rotate: 360 }}
                exit={{ scale: 0 }}
                transition={{ 
                  scale: { duration: 0.3 },
                  rotate: { duration: 2, repeat: Infinity, ease: "linear" }
                }}
              >
                <span className="text-3xl">
                  {currentObject.type === 'fruit' ? '🍎' : '💣'}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hit Effects */}
          <AnimatePresence>
            {hitEffects.map(effect => (
              <motion.div
                key={effect.id}
                className="absolute text-3xl pointer-events-none"
                style={{ left: effect.x, top: effect.y }}
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: effect.success ? 2 : 1.5, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                {effect.success 
                  ? (effect.type === 'fruit' ? '✨' : '💥') 
                  : '❌'}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Sword */}
          {gameStatus === 'round-active' && (
            <motion.div
              className="absolute w-48 h-2 origin-left"
              style={{ 
                left: swordPosition.x,
                top: swordPosition.y,
                transform: `translateY(-50%) rotate(${swordAngle}deg)`
              }}
              animate={{ 
                scaleX: isSwinging ? 1.2 : 1,
                backgroundColor: isSwinging ? '#fbbf24' : '#9ca3af'
              }}
              transition={{ duration: 0.1 }}
            >
              <div className="absolute -left-2 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-yellow-500 rounded-full"></div>
              <div className="absolute -right-1 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-gray-300 rounded-full"></div>
            </motion.div>
          )}

          {/* Game Overlays */}
          {gameStatus === 'waiting' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-80 z-20">
              <h2 className="text-4xl font-bold mb-4 text-pink-400">🔪 Fruit Slice</h2>
              <p className="text-gray-300 mb-2 text-center max-w-md">
                Slice fruits for +1 point, avoid bombs which deduct 1 point!
              </p>
              <p className="text-gray-300 mb-6">First to 10 points wins!</p>
              <button 
                onClick={initializeGame}
                className="bg-pink-600 hover:bg-pink-500 text-white font-bold py-3 px-8 rounded-lg text-xl transition-colors"
              >
                START GAME
              </button>
              <p className="text-gray-400 mt-4 text-sm">Move mouse/touch to aim, click/tap to slice</p>
            </div>
          )}

          {gameStatus === 'playing' && !currentObject && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-50 z-10">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-4xl font-bold text-yellow-400 mb-4"
              >
                Round {round}
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xl text-gray-300"
              >
                Get ready...
              </motion.div>
            </div>
          )}

          {gameStatus === 'round-result' && currentObject && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-60 z-10">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className={`text-5xl mb-4 ${
                  currentObject.type === 'fruit' 
                    ? (currentObject.sliced ? 'text-green-400' : 'text-red-400')
                    : (currentObject.sliced ? 'text-red-400' : 'text-green-400')
                }`}
              >
                {currentObject.sliced 
                  ? (currentObject.type === 'fruit' ? '✅ +1' : '💣 -1') 
                  : '⏳'}
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-2xl text-gray-300"
              >
                {currentObject.sliced 
                  ? (currentObject.type === 'fruit' ? 'Fruit Sliced!' : 'Bomb Hit!')
                  : 'Time Up!'}
              </motion.div>
            </div>
          )}

          {(gameStatus === 'game-over' || gameStatus === 'won') && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-80 z-20">
              <h2 className="text-5xl font-bold mb-4">
                {gameStatus === 'won' ? (
                  <span className="text-yellow-400">🏆 You Win!</span>
                ) : (
                  <span className="text-red-400">💀 Game Over!</span>
                )}
              </h2>
              <p className="text-3xl mb-2">
                Final Score: <span className="font-bold text-yellow-400">{player1Score}</span> - {player2Score}
              </p>
              <p className="text-gray-300 mb-6 text-center max-w-md">
                {gameStatus === 'won' 
                  ? 'Congratulations! You reached 10 points first!' 
                  : 'Your opponent reached 10 points first!'}
              </p>
              
              <div className="flex space-x-4">
                <button 
                  onClick={() => navigate('/home')}
                  className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-6 rounded-lg text-lg transition-colors"
                >
                  Back to Home
                </button>
                <button 
                  className="bg-pink-600 hover:bg-pink-500 text-white font-bold py-3 px-6 rounded-lg text-lg transition-colors"
                >
                  Finalize Match
                </button>
              </div>
            </div>
          )}

          {/* Instructions overlay */}
          {(gameStatus === 'round-active') && (
            <div className="absolute top-4 left-4 bg-black bg-opacity-50 px-3 py-1 rounded-lg text-sm">
              Move to aim, click/tap to slice!
            </div>
          )}
        </div>

        {/* Game Instructions */}
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <h3 className="text-xl font-bold mb-2 text-pink-400">How to Play</h3>
          <ul className="list-disc pl-5 space-y-1 text-gray-300">
            <li>Move your mouse/finger to aim the sword</li>
            <li>Click/tap to swing and slice objects</li>
            <li>Slice fruits (🍎) for +1 point</li>
            <li>Avoid bombs (💣) which deduct 1 point</li>
            <li>First player to reach 10 points wins</li>
            <li>New objects appear after each slice or when time runs out</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FruitSlice;