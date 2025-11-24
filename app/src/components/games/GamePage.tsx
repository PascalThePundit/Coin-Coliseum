import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { motion } from 'framer-motion';
import { finalizeMatch } from '../../../contract/app/src/utils/gameEvents';

interface GameInfo {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  rules: string[];
  minStake: number;
  maxStake: number;
  minPlayers: number;
  maxPlayers: number;
}

const GamePage: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { connected, publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const [gameInfo, setGameInfo] = useState<GameInfo | null>(null);
  const [stakeAmount, setStakeAmount] = useState(0.1);
  const [matchStatus, setMatchStatus] = useState<'idle' | 'creating' | 'joining' | 'starting' | 'playing' | 'completed'>('idle');
  const [matchId, setMatchId] = useState<string | null>(null);
  const [opponents, setOpponents] = useState<Array<{ id: string; name: string; avatar: string }>>([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [playerScore, setPlayerScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [gameObjects, setGameObjects] = useState<Array<{ id: number; type: string; x: number; y: number; collected: boolean }>>([]);
  const [hitEffects, setHitEffects] = useState<Array<{ id: number; x: number; y: number; type: string; success: boolean }>>([]);

  // Game information mapping
  const gameData: { [key: string]: GameInfo } = {
    luck: {
      id: 'luck',
      title: 'Luck Arena',
      description: 'Best-of-10 with SUDDEN DEATH! Test your luck in the ultimate coin battle.',
      icon: '🎲',
      color: 'from-purple-600 to-indigo-800',
      rules: [
        'Each player selects a coin to represent them in battle',
        '10 rounds of coin flips determine the winner of each round',
        'First player to win 6 rounds wins the match',
        'If tied 5-5, sudden death rounds continue until one player wins',
        'Stake amount is determined before the match begins',
        'Winner takes the pot minus a small network fee'
      ],
      minStake: 0.05, // Updated to enforce minimum stake
      maxStake: 10,
      minPlayers: 2,
      maxPlayers: 2
    },
    rps: {
      id: 'rps',
      title: 'Rock Paper Scissors',
      description: 'First to 3 wins with commit-reveal strategy. Classic game, high stakes!',
      icon: '✊',
      color: 'from-red-600 to-orange-600',
      rules: [
        'Players simultaneously select Rock, Paper, or Scissors',
        'Commit-reveal protocol ensures fair play without cheating',
        'First player to win 3 rounds wins the match',
        'In case of a tie, the round is replayed',
        'Stakes are locked before the match begins',
        'Winner receives the pot minus network fees'
      ],
      minStake: 0.05,
      maxStake: 5,
      minPlayers: 2,
      maxPlayers: 2
    },
    grab: {
      id: 'grab',
      title: 'Grab & Go',
      description: '1-minute tap fest! Collect coins, avoid bombs across the screen.',
      icon: '🎯',
      color: 'from-yellow-600 to-amber-800',
      rules: [
        'Tap coins (🪙) = +2 points',
        'Tap bombs (💣) = -1 point',
        'Game lasts exactly 60 seconds',
        'Player with the highest score wins',
        'If tied, sudden death single spawn (coin vs bomb) until points differ by 1',
        'Stake is locked before match begins',
        'Winner takes the pot minus network fees'
      ],
      minStake: 0.05, // Updated to enforce minimum stake (was 0.01)
      maxStake: 2,
      minPlayers: 2,
      maxPlayers: 2
    },
    snake: {
      id: 'snake',
      title: 'Sol-eating Snake',
      description: 'Guide your snake to eat SOL logos without hitting walls or yourself.',
      icon: '🐍',
      color: 'from-green-600 to-emerald-800',
      rules: [
        'Snake moves continuously in chosen direction',
        'Eat SOL logos (◎) to grow and earn points',
        'Avoid walls and your own body',
        'First to 10 points wins',
        'Timer ends at 60-90 seconds',
        'Player who dies loses immediately',
        'Winner takes the pot minus network fees'
      ],
      minStake: 0.05, // Updated to enforce minimum stake (was 0.02)
      maxStake: 3,
      minPlayers: 2,
      maxPlayers: 2
    },
    fruit: {
      id: 'fruit',
      title: 'Fruit Slice',
      description: 'Slice fruits, avoid bombs! First to 10 points wins.',
      icon: '🔪',
      color: 'from-pink-600 to-rose-800',
      rules: [
        'Center fruit spawns randomly',
        'Each user has a sword aimed at fruit',
        'On tap, sword swings to slice the fruit',
        'Slice fruit = +1 point',
        'Slice bomb = -1 point',
        'First to 10 points wins',
        'No timer needed',
        'Winner takes the pot minus network fees'
      ],
      minStake: 0.05,
      maxStake: 4,
      minPlayers: 2,
      maxPlayers: 2
    }
  };

  // Initialize game info
  useEffect(() => {
    if (gameId && gameData[gameId]) {
      setGameInfo(gameData[gameId]);
      setStakeAmount(gameData[gameId].minStake);
    }
  }, [gameId]);

  // Mock opponents data
  useEffect(() => {
    // In a real implementation, this would come from the blockchain or API
    const mockOpponents = [
      { id: '1', name: 'Ares4927', avatar: '🥷' },
      { id: '2', name: 'Zeus1834', avatar: '⚡' },
      { id: '3', name: 'Hera7391', avatar: '👑' },
      { id: '4', name: 'Apollo2847', avatar: '☀️' },
      { id: '5', name: 'Artemis9103', avatar: '🏹' },
      { id: '6', name: 'Poseidon5729', avatar: '🌊' },
      { id: '7', name: 'Athena3847', avatar: '🦉' },
      { id: '8', name: 'Hermes1938', avatar: '🦅' },
      { id: '9', name: 'Dionysus4829', avatar: '🍇' },
      { id: '10', name: 'Hestia7392', avatar: '🔥' },
    ];
    
    setOpponents(mockOpponents);
  }, []);

  // Handle create match
  const handleCreateMatch = async () => {
    if (!connected || !publicKey || !gameInfo) return;
    
    // Enforce minimum stake of 0.05 TEST for all live games
    if (stakeAmount < 0.05) {
      alert('Minimum stake is 0.05 TEST. Please increase your stake to play.');
      return;
    }
    
    try {
      setMatchStatus('creating');
      
      // In a real implementation, you would:
      // 1. Create a transaction to call the program's create_match instruction
      // 2. Send the transaction
      // 3. Wait for confirmation
      // 4. Set the match ID and update status
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newMatchId = `match-${Date.now()}`;
      setMatchId(newMatchId);
      setMatchStatus('joining');
      
      // Simulate joining the match
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMatchStatus('waiting');
    } catch (error) {
      console.error('Error creating match:', error);
      setMatchStatus('idle');
    }
  };

  // Handle join match
  const handleJoinMatch = async (opponentId: string) => {
    if (!connected || !publicKey || !gameInfo || !matchId) return;
    
    try {
      setMatchStatus('joining');
      
      // In a real implementation, you would:
      // 1. Create a transaction to call the program's join_match instruction
      // 2. Send the transaction
      // 3. Wait for confirmation
      // 4. Update status
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setMatchStatus('waiting');
    } catch (error) {
      console.error('Error joining match:', error);
      setMatchStatus('idle');
    }
  };

  // Handle start match
  const handleStartMatch = async () => {
    if (!connected || !publicKey || !gameInfo || !matchId) return;
    
    try {
      setMatchStatus('starting');
      
      // In a real implementation, you would:
      // 1. Create a transaction to call the program's start_match instruction
      // 2. Send the transaction
      // 3. Wait for confirmation
      // 4. Update status
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setMatchStatus('playing');
      setTimeLeft(60);
      
      // Start game timer
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setMatchStatus('completed');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      // Start game objects spawning
      const spawnTimer = setInterval(() => {
        if (matchStatus === 'playing') {
          const newObj = {
            id: Date.now(),
            type: Math.random() > 0.7 ? 'fruit' : 'bomb',
            x: Math.random() * 90 + 5, // 5-95% of screen width
            y: Math.random() * 90 + 5, // 5-95% of screen height
            collected: false
          };
          
          setGameObjects(prev => [...prev, newObj]);
        }
      }, 1000);
      
      // Cleanup timers
      return () => {
        clearInterval(timer);
        clearInterval(spawnTimer);
      };
    } catch (error) {
      console.error('Error starting match:', error);
      setMatchStatus('idle');
    }
  };

  // Handle object interaction (for games like Grab & Go, Fruit Slice, etc.)
  const handleObjectInteraction = (objectId: number) => {
    if (matchStatus !== 'playing') return;
    
    setGameObjects(prev => 
      prev.map(obj => 
        obj.id === objectId 
          ? { ...obj, collected: true } 
          : obj
      )
    );
    
    const object = gameObjects.find(obj => obj.id === objectId);
    if (object) {
      // Add hit effect
      setHitEffects(prev => [...prev, {
        id: Date.now(),
        x: object.x,
        y: object.y,
        type: object.type,
        success: true
      }]);
      
      // Update score
      if (object.type === 'fruit') {
        setPlayerScore(prev => prev + (gameId === 'grab' ? 2 : 1));
      } else if (object.type === 'bomb') {
        setPlayerScore(prev => Math.max(0, prev - 1));
      }
    }
  };

  // Handle finalize match
  const handleFinalizeMatch = async () => {
    if (!connected || !publicKey || !gameInfo || !matchId) return;
    
    try {
      // In a real implementation, you would:
      // 1. Create a transaction to call the program's finalize_match instruction
      // 2. Send the transaction
      // 3. Wait for confirmation
      // 4. Navigate to results page or home
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // For both AI and live games, redirect back to home screen after finishing
      // For live games, also handle reward distribution
      if (isLiveMode && stakeAmount) {
        try {
          await finalizeMatch(
            matchId,
            publicKey,
            stakeAmount,
            'escrow_account_placeholder', // In a real implementation, this would be the actual escrow account
            connection,
            sendTransaction
          );
        } catch (error) {
          console.error('Error finalizing match:', error);
          alert('Failed to finalize match. Please try again.');
        }
      }
      
      navigate('/home');
    } catch (error) {
      console.error('Error finalizing match:', error);
    }
  };

  if (!gameInfo) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-xl text-gray-300">Loading game details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${gameInfo.color} p-4`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gray-900 bg-opacity-90 rounded-lg p-4 mb-6 border border-gray-700">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <span className="text-4xl mr-3">{gameInfo.icon}</span>
              <h1 className="text-3xl font-bold text-yellow-400">{gameInfo.title}</h1>
            </div>
            <button 
              onClick={() => navigate('/home')}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>

        {!connected ? (
          // Wallet connection prompt
          <div className="bg-gray-900 bg-opacity-90 rounded-lg p-8 border border-gray-700 text-center">
            <div className="text-5xl mb-4">{gameInfo.icon}</div>
            <h2 className="text-3xl font-bold text-white mb-4">Connect Wallet to Play</h2>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              {gameInfo.description}
            </p>
            <WalletMultiButton 
              className="!bg-green-700 !text-white hover:!bg-green-600 !rounded-lg !px-8 !py-4 !text-xl !font-bold" 
            />
          </div>
        ) : matchStatus === 'idle' ? (
          // Match creation form
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Game Info */}
            <div className="lg:col-span-2 bg-gray-900 bg-opacity-90 rounded-lg p-6 border border-gray-700">
              <h2 className="text-2xl font-bold text-white mb-4">Game Rules</h2>
              <ul className="list-disc pl-5 space-y-2 text-gray-300">
                {gameInfo.rules.map((rule, index) => (
                  <li key={index}>{rule}</li>
                ))}
              </ul>
              
              <div className="mt-6">
                <h3 className="text-xl font-bold text-white mb-3">Staking Options</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[0.1, 0.25, 0.5, 1.0].map(amount => (
                    <button
                      key={amount}
                      onClick={() => setStakeAmount(amount)}
                      className={`py-3 rounded-lg font-bold transition-all ${
                        stakeAmount === amount
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {amount} SOL
                    </button>
                  ))}
                </div>
                
                <div className="mt-4">
                  <label className="block text-gray-300 font-medium mb-2">
                    Custom Stake Amount (SOL)
                  </label>
                  <input
                    type="number"
                    value={stakeAmount}
                    onChange={(e) => setStakeAmount(parseFloat(e.target.value) || gameInfo.minStake)}
                    min={gameInfo.minStake}
                    max={gameInfo.maxStake}
                    step="0.01"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <p className="text-gray-400 text-sm mt-1">
                    Min: {gameInfo.minStake} SOL | Max: {gameInfo.maxStake} SOL
                  </p>
                </div>
              </div>
              
              <div className="mt-6">
                <button
                  onClick={handleCreateMatch}
                  disabled={matchStatus === 'creating'}
                  className="w-full bg-green-700 hover:bg-green-600 text-white font-bold py-4 px-6 rounded-lg text-xl transition-colors disabled:opacity-50"
                >
                  {matchStatus === 'creating' ? 'Creating Match...' : 'CREATE MATCH'}
                </button>
              </div>
            </div>

            {/* Available Opponents */}
            <div className="bg-gray-900 bg-opacity-90 rounded-lg p-6 border border-gray-700">
              <h2 className="text-2xl font-bold text-white mb-4">Available Opponents</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-green-700 scrollbar-track-gray-800">
                {opponents.map(opponent => (
                  <motion.div
                    key={opponent.id}
                    className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700 hover:border-green-500 transition-all cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    onClick={() => handleJoinMatch(opponent.id)}
                  >
                    <div className="flex items-center">
                      <div className="text-2xl mr-3">{opponent.avatar}</div>
                      <div>
                        <h3 className="font-bold text-white">{opponent.name}</h3>
                        <p className="text-gray-400 text-sm">Online now</p>
                      </div>
                    </div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        ) : matchStatus === 'waiting' ? (
          // Waiting for opponent
          <div className="bg-gray-900 bg-opacity-90 rounded-lg p-8 border border-gray-700 text-center">
            <div className="text-5xl mb-4">{gameInfo.icon}</div>
            <h2 className="text-3xl font-bold text-white mb-4">Waiting for Opponent</h2>
            <p className="text-gray-300 mb-6">
              Match ID: <span className="font-mono">{matchId?.substring(0, 8)}...</span>
            </p>
            <div className="flex justify-center space-x-4">
              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-gray-400">Stake</p>
                <p className="text-2xl font-bold text-yellow-400">{stakeAmount} SOL</p>
              </div>
              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-gray-400">Game</p>
                <p className="text-2xl font-bold text-white">{gameInfo.title}</p>
              </div>
            </div>
            <div className="mt-6">
              <button
                onClick={handleStartMatch}
                className="bg-green-700 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg text-xl transition-colors"
              >
                START MATCH
              </button>
            </div>
          </div>
        ) : matchStatus === 'playing' ? (
          // Game in progress
          <div className="bg-gray-900 bg-opacity-90 rounded-lg p-6 border border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-white">{gameInfo.title}</h2>
              <div className="flex items-center space-x-4">
                <div className="bg-gray-800 px-4 py-2 rounded-lg">
                  <span className="text-gray-400">Time: </span>
                  <span className={`font-bold ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>
                    {timeLeft}s
                  </span>
                </div>
                <div className="bg-gray-800 px-4 py-2 rounded-lg">
                  <span className="text-gray-400">Stake: </span>
                  <span className="font-bold text-yellow-400">{stakeAmount} SOL</span>
                </div>
              </div>
            </div>

            {/* Score board */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-800 rounded-lg p-4 border border-blue-700">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                    <span className="font-bold">P1</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-white">You</h3>
                    <p className="text-gray-400 text-sm">Connected Wallet</p>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-3xl font-bold text-yellow-400">{playerScore}</p>
                    <p className="text-gray-400 text-sm">Score</p>
                  </div>
                </div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4 border border-red-700">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center mr-3">
                    <span className="font-bold">P2</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-white">Opponent</h3>
                    <p className="text-gray-400 text-sm">Waiting...</p>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-3xl font-bold text-yellow-400">{opponentScore}</p>
                    <p className="text-gray-400 text-sm">Score</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Game area */}
            <div 
              className="relative bg-gray-800 rounded-lg border-2 border-dashed border-green-600 overflow-hidden"
              style={{ height: '60vh' }}
            >
              {/* Game objects */}
              {gameObjects.filter(obj => !obj.collected).map(object => (
                <motion.div
                  key={object.id}
                  className={`absolute w-16 h-16 rounded-full flex items-center justify-center cursor-pointer select-none ${
                    object.type === 'fruit' 
                      ? 'bg-green-500 border-4 border-green-300' 
                      : 'bg-red-500 border-4 border-red-300'
                  }`}
                  style={{ left: `${object.x}%`, top: `${object.y}%`, transform: 'translate(-50%, -50%)' }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleObjectInteraction(object.id)}
                >
                  <span className="text-3xl">
                    {object.type === 'fruit' ? '🍎' : '💣'}
                  </span>
                </motion.div>
              ))}

              {/* Hit effects */}
              {hitEffects.map(effect => (
                <motion.div
                  key={effect.id}
                  className="absolute text-3xl pointer-events-none"
                  style={{ left: `${effect.x}%`, top: `${effect.y}%`, transform: 'translate(-50%, -50%)' }}
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 2, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {effect.success 
                    ? (effect.type === 'fruit' ? '✨' : '💥') 
                    : '❌'}
                </motion.div>
              ))}

              {/* Game instructions */}
              <div className="absolute top-4 left-4 bg-black bg-opacity-50 px-3 py-1 rounded-lg text-sm">
                {gameId === 'grab' 
                  ? 'Tap coins (🍎) for +2 points, avoid bombs (💣)!'
                  : gameId === 'fruit'
                  ? 'Slice fruits (🍎) for +1 point, avoid bombs (💣)!'
                  : 'Game in progress...'}
              </div>
            </div>

            {/* Game controls */}
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleFinalizeMatch}
                className="bg-red-700 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                END MATCH
              </button>
            </div>
          </div>
        ) : matchStatus === 'completed' ? (
          // Match completed
          <div className="bg-gray-900 bg-opacity-90 rounded-lg p-8 border border-gray-700 text-center">
            <div className="text-5xl mb-4">{gameInfo.icon}</div>
            <h2 className="text-3xl font-bold text-yellow-400 mb-4">MATCH COMPLETED</h2>
            <p className="text-2xl text-white mb-2">
              Final Score: <span className="font-bold text-yellow-400">{playerScore}</span> - {opponentScore}
            </p>
            <p className="text-gray-300 mb-6">
              {playerScore > opponentScore 
                ? '🎉 Congratulations! You won!' 
                : playerScore < opponentScore 
                ? '😢 Better luck next time!' 
                : '🤝 It\'s a tie!'}
            </p>
            
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => navigate('/home')}
                className="bg-green-700 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Back to Home
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default GamePage;