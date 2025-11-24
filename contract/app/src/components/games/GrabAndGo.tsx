import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMatchmaking } from '../../utils/anchor';
import { recordEvent, finalizeMatch } from '../../utils/gameEvents';
import StakeTokens from '../StakeTokens';
import { useConnection } from '@solana/wallet-adapter-react';

interface GameObject {
  id: number;
  type: 'coin' | 'bomb';
  x: number;
  y: number;
  collected: boolean;
}

interface HitEffect {
  id: number;
  x: number;
  y: number;
  type: 'coin' | 'bomb';
}

const GrabAndGo: React.FC = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { publicKey } = useWallet();
  const { connection } = useConnection();
  const { sendTransaction } = useWallet();
  const { createMatch, matches, loading } = useMatchmaking();
  
  const [gameState, setGameState] = useState<'idle' | 'staking' | 'playing' | 'finished' | 'suddenDeath'>('idle');
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [objects, setObjects] = useState<GameObject[]>([]);
  const [gameObjects, setGameObjects] = useState<Record<number, GameObject>>({});
  const [hitEffects, setHitEffects] = useState<HitEffect[]>([]);
  const [opponentScore, setOpponentScore] = useState(0);
  const [showSuddenDeath, setShowSuddenDeath] = useState(false);
  const [stakeAmount, setStakeAmount] = useState<number | null>(null);
  const [escrowAccount, setEscrowAccount] = useState<string | null>(null);
  
  const nextId = useRef(1);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const spawnIntervalRef = useRef<NodeJS.Timeout | number | null>(null);
  const gameLoopRef = useRef<NodeJS.Timeout | number | null>(null);

  // Initialize game
  const initializeGame = useCallback(() => {
    setGameState('staking');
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
      const result = await createMatch('grab-and-go', amount);
      console.log('Match created:', result);
      setGameState('playing');
      
      // Reset game state
      setTimeLeft(60);
      setScore(0);
      setObjects([]);
      setGameObjects({});
      setHitEffects([]);
      nextId.current = 1;
    } catch (error) {
      console.error('Error creating match:', error);
      alert('Failed to create match. Please try again.');
      setGameState('idle');
    }
  }, [createMatch]);

  // Spawn a new object
  const spawnObject = useCallback(() => {
    if (!gameAreaRef.current || gameState !== 'playing') return;
    
    const gameArea = gameAreaRef.current;
    const gameWidth = gameArea.clientWidth;
    const gameHeight = gameArea.clientHeight;
    
    // Randomly decide if it's a coin (70%) or bomb (30%)
    const isCoin = Math.random() < 0.7;
    const type = isCoin ? 'coin' : 'bomb';
    
    // Random position within the game area
    const x = Math.random() * (gameWidth - 60);
    const y = Math.random() * (gameHeight - 60);
    
    const newObject: GameObject = {
      id: nextId.current++,
      type,
      x,
      y,
      collected: false
    };
    
    setObjects(prev => [...prev, newObject]);
    setGameObjects(prev => ({ ...prev, [newObject.id]: newObject }));
  }, [gameState]);

  // Handle object click
  const handleObjectClick = useCallback((id: number, type: 'coin' | 'bomb') => {
    setObjects(prev => prev.map(obj => 
      obj.id === id ? { ...obj, collected: true } : obj
    ));
    
    setGameObjects(prev => {
      const newObj = { ...prev };
      if (newObj[id]) {
        newObj[id] = { ...newObj[id], collected: true };
      }
      return newObj;
    });
    
    // Add hit effect
    const obj = gameObjects[id];
    if (obj) {
      setHitEffects(prev => [...prev, { 
        id: Date.now(), 
        x: obj.x, 
        y: obj.y, 
        type 
      }]);
    }
    
    // Update score
    let newScore = score;
    if (type === 'coin') {
      newScore = score + 2;
      setScore(prev => prev + 2);
    } else {
      newScore = Math.max(0, score - 1); // Don't go below 0
      setScore(prev => Math.max(0, prev - 1));
    }
    
    // In sudden death mode, end the game immediately when someone scores
    if (gameState === 'suddenDeath' && newScore > 0) {
      // End sudden death round immediately
      if (spawnIntervalRef.current) {
        clearInterval(spawnIntervalRef.current as number);
      }
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current as number);
      }
      setGameState('finished');
    }
    
    // Record event
    recordEvent(matchId || 'grab-and-go', { 
      type: 'object_collected',
      timestamp: Date.now(),
      data: {
        objectId: id,
        objectType: type,
        score: newScore
      }
    });
  }, [gameObjects, gameState, matchId, recordEvent, score]);

  // Game loop
  useEffect(() => {
    if (gameState === 'playing' || gameState === 'suddenDeath') {
      // Spawn objects at different intervals based on game state
      const spawnInterval = gameState === 'suddenDeath' ? 300 : (500 + Math.random() * 400);
      
      if (spawnIntervalRef.current) {
        clearInterval(spawnIntervalRef.current as number);
      }
      spawnIntervalRef.current = setInterval(() => {
        spawnObject();
      }, spawnInterval) as unknown as number;
      
      // Game timer
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current as number);
      }
      gameLoopRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Game finished
            if (spawnIntervalRef.current) {
              clearInterval(spawnIntervalRef.current as number);
            }
            if (gameLoopRef.current) {
              clearInterval(gameLoopRef.current as number);
            }
            setGameState('finished');
            return 0;
          }
          return prev - 1;
        });
      }, 1000) as unknown as number;
    }
    
    return () => {
      if (spawnIntervalRef.current) {
        clearInterval(spawnIntervalRef.current as number);
      }
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current as number);
      }
    };
  }, [gameState, spawnObject]);

  // Handle sudden death
  const handleSuddenDeath = useCallback(() => {
    // Set game state to sudden death
    setGameState('suddenDeath');
    setTimeLeft(30); // 30 seconds for sudden death round
    setScore(0); // Reset score for sudden death
    setOpponentScore(0); // Reset opponent score for sudden death
    setObjects([]);
    setGameObjects({});
    setHitEffects([]);
    
    // Record sudden death event
    recordEvent(matchId || 'grab-and-go', { 
      type: 'sudden_death_start',
      timestamp: Date.now(),
      data: {}
    });
  }, [matchId, recordEvent]);
  
  // Handle finalization
  const handleFinalize = useCallback(async () => {
    if (publicKey && stakeAmount && escrowAccount) {
      try {
        // In a real implementation, the winner would be determined by the game logic
        // For this demo, we'll assume the current player is the winner
        await finalizeMatch(
          matchId || 'grab-and-go', 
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

  // Clean up hit effects
  useEffect(() => {
    const cleanup = setTimeout(() => {
      setHitEffects([]);
    }, 1000);
    
    return () => clearTimeout(cleanup);
  }, [hitEffects]);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Game Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-green-700">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <h1 className="text-3xl font-bold text-green-400">🎯 Grab & Go</h1>
            <div className="flex flex-wrap gap-4">
              <div className="bg-gray-700 px-4 py-2 rounded-lg">
                <span className="text-gray-400">Time: </span>
                <span className={`font-bold ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>
                  {timeLeft}s
                </span>
              </div>
              <div className="bg-gray-700 px-4 py-2 rounded-lg">
                <span className="text-gray-400">Score: </span>
                <span className="font-bold text-yellow-400">{score}</span>
              </div>
              <div className="bg-gray-700 px-4 py-2 rounded-lg">
                <span className="text-gray-400">Opponent: </span>
                <span className="font-bold text-red-400">{opponentScore}</span>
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
             style={{ height: '500px' }}
             ref={gameAreaRef}>
          
          {/* Game Objects */}
          {objects.map(obj => !obj.collected && (
            <motion.div
              key={obj.id}
              className={`absolute w-12 h-12 flex items-center justify-center cursor-pointer rounded-full ${
                obj.type === 'coin' 
                  ? 'bg-yellow-400 text-black border-2 border-yellow-500' 
                  : 'bg-red-500 text-white border-2 border-red-600'
              }`}
              style={{ left: obj.x, top: obj.y }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleObjectClick(obj.id, obj.type)}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              {obj.type === 'coin' ? '◎' : '💣'}
            </motion.div>
          ))}

          {/* Hit Effects */}
          <AnimatePresence>
            {hitEffects.map(effect => (
              <motion.div
                key={effect.id}
                className={`absolute w-16 h-16 flex items-center justify-center rounded-full ${
                  effect.type === 'coin' 
                    ? 'bg-yellow-400 text-black' 
                    : 'bg-red-500 text-white'
                }`}
                style={{ left: effect.x - 8, top: effect.y - 8 }}
                initial={{ scale: 1, opacity: 1 }}
                animate={{ scale: 2, opacity: 0 }}
                exit={{ opacity: 0 }}
              >
                {effect.type === 'coin' ? '+2' : '-1'}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Game Overlays */}
          {gameState === 'idle' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-80 z-20">
              <h2 className="text-3xl font-bold mb-4 text-green-400">🎯 Grab & Go</h2>
              <p className="text-gray-300 mb-2">Tap coins (◎) to collect TEST tokens!</p>
              <p className="text-gray-300 mb-6">Avoid bombs (💣) or lose points!</p>
              <button 
                onClick={initializeGame}
                className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded-lg text-xl transition-colors"
              >
                START GAME
              </button>
            </div>
          )}

          {gameState === 'staking' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80 z-20 p-4">
              <StakeTokens 
                onStake={handleStake}
                onCancel={() => setGameState('idle')}
                minStake={0.1}
              />
            </div>
          )}

          {gameState === 'finished' && !showSuddenDeath && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-80 z-20">
              <h2 className="text-4xl font-bold mb-4">
                {score > opponentScore ? (
                  <span className="text-yellow-400">🏆 You Win!</span>
                ) : score < opponentScore ? (
                  <span className="text-red-400">💀 You Lose!</span>
                ) : (
                  <span className="text-blue-400">🤝 Tie Game!</span>
                )}
              </h2>
              <p className="text-2xl mb-2">
                Final Score: <span className="font-bold text-yellow-400">{score}</span> - 
                <span className="font-bold text-red-400"> {opponentScore}</span>
              </p>
              
              {score === opponentScore ? (
                <div className="text-center">
                  <p className="text-xl text-yellow-400 mb-4">Scores are tied!</p>
                  <button
                    onClick={handleSuddenDeath}
                    className="bg-gradient-to-r from-yellow-600 to-yellow-800 hover:from-yellow-500 hover:to-yellow-700 text-white font-bold py-3 px-6 rounded-lg text-xl transition-all transform hover:scale-105"
                  >
                    🔥 SUDDEN DEATH ROUND 🔥
                  </button>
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

        {/* Game Instructions */}
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <h3 className="text-xl font-bold mb-2 text-green-400">How to Play</h3>
          <ul className="list-disc pl-5 space-y-1 text-gray-300">
            <li>Tap coins (◎) to earn 2 points each</li>
            <li>Avoid bombs (💣) or lose 1 point</li>
            <li>Game lasts 60 seconds</li>
            <li>Highest score wins the match</li>
            <li><strong>Stake TEST tokens to play - winner takes all!</strong></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default GrabAndGo;