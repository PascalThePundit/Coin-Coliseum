import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import gladiatorIdle from '../assets/gladiator-idle.json';
import gladiatorAttack from '../assets/gladiator-attack.json';
import attackSound from '../assets/attack.mp3';
import drumrollSound from '../assets/drumroll.mp3';
import trumpetSound from '../assets/trumpet.mp3';
import Jazzicon from 'react-jazzicon';
import { useWallet } from '@solana/wallet-adapter-react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';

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

const SkillArena: React.FC = () => {
  const { connected, publicKey } = useWallet();
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isLiveMode = location.pathname.includes('/live/');
  const stakeAmount = location.state?.stakeAmount || 0;
  
  const [round, setRound] = useState(1);
  const [p1Health, setP1Health] = useState(3);
  const [p2Health, setP2Health] = useState(3);
  const [banner, setBanner] = useState<string>('');
  const [p1Move, setP1Move] = useState<RPSMove | null>(null);
  const [p2Move, setP2Move] = useState<RPSMove | null>(null);
  const [reveal, setReveal] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'player1' | 'player2' | null>(null);
  const attackAudio = useRef<HTMLAudioElement | null>(null);
  const drumrollAudio = useRef<HTMLAudioElement | null>(null);
  const trumpetAudio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    attackAudio.current = new Audio(attackSound);
    drumrollAudio.current = new Audio(drumrollSound);
    trumpetAudio.current = new Audio(trumpetSound);
  }, []);

  // Simulate commit-reveal (for demo, both moves are chosen by user)
  const handleMove = (player: 1 | 2, move: RPSMove) => {
    if (animating || gameOver) return;
    if (player === 1) setP1Move(move);
    else setP2Move(move);
  };

  const handleReveal = () => {
    if (!p1Move || !p2Move) return;
    setReveal(true);
    setAnimating(true);
    setBanner('Revealing Moves...');
    drumrollAudio.current?.play();
    setTimeout(() => {
      const winner = getWinner(p1Move, p2Move);
      if (winner === 1) {
        setBanner('Player 1 Attacks!');
        attackAudio.current?.play();
        setTimeout(() => {
          setP2Health(h => Math.max(0, h - 1));
          setBanner('');
          setAnimating(false);
          nextRound();
        }, 1200);
      } else if (winner === -1) {
        setBanner('Player 2 Attacks!');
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
    setRound(r => r + 1);
    setP1Move(null);
    setP2Move(null);
    setReveal(false);
    if (p1Health === 0 || p2Health === 0) {
      const gameWinner = p1Health === 0 ? 'player2' : 'player1';
      setBanner(gameWinner === 'player1' ? 'Player 1 Wins!' : 'Player 2 Wins!');
      setWinner(gameWinner);
      setGameOver(true);
      trumpetAudio.current?.play();
      
      // For live mode, we would interact with the smart contract here
      if (isLiveMode) {
        // Smart contract interaction would go here
        console.log(`Live game winner: ${gameWinner}, Stake: ${stakeAmount} TEST`);
        // In a real implementation, we would:
        // 1. Lock tokens in escrow
        // 2. Pair players
        // 3. Release payout to winner
      }
    }
  };

  const handleReturnHome = () => {
    navigate('/home');
  };

  // Health bar component
  const HealthBar = ({ health, maxHealth }: { health: number; maxHealth: number }) => (
    <div className="w-full h-4 bg-gray-700 rounded-full overflow-hidden">
      <motion.div
        initial={false}
        animate={{ width: `${(health / maxHealth) * 100}%` }}
        className="h-full bg-red-500"
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-black text-white flex flex-col items-center justify-center p-4 relative">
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
      
      <motion.h2 
        initial={{ scale: 0.8 }} 
        animate={{ scale: 1 }} 
        className="text-4xl font-bold mb-4"
      >
        Skill Arena — Rock Paper Scissors
      </motion.h2>
      
      {isLiveMode && (
        <div className="bg-yellow-900 text-yellow-300 px-4 py-2 rounded-lg mb-4 font-bold">
          Live Game - Stake: {stakeAmount} TEST
        </div>
      )}
      
      <div className="flex gap-8 items-center mb-8">
        <div className="flex flex-col items-center">
          <div className="mb-2">
            {publicKey ? (
              <div className="flex items-center gap-2">
                <Jazzicon diameter={28} seed={parseInt(publicKey.toBase58().slice(0, 8), 16)} />
                <span className="text-xs bg-white px-2 py-1 rounded shadow font-mono text-black">
                  {publicKey.toBase58().slice(0, 6)}...{publicKey.toBase58().slice(-4)}
                </span>
              </div>
            ) : (
              <div className="text-sm text-gray-300">Player 1</div>
            )}
          </div>
          <div className="mb-4">
            <Lottie 
              animationData={reveal && getWinner(p1Move!, p2Move!) === 1 ? gladiatorAttack : gladiatorIdle} 
              style={{ width: 120, height: 120 }} 
            />
          </div>
          <span>Player 1</span>
          <HealthBar health={p1Health} maxHealth={3} />
          <div className="text-sm mt-1">{p1Health}/3</div>
        </div>
        
        <span className="text-4xl">VS</span>
        
        <div className="flex flex-col items-center">
          <div className="mb-2">
            <div className="w-7 h-7 rounded-full bg-gray-300" />
          </div>
          <div className="mb-4">
            <Lottie 
              animationData={reveal && getWinner(p1Move!, p2Move!) === -1 ? gladiatorAttack : gladiatorIdle} 
              style={{ width: 120, height: 120 }} 
            />
          </div>
          <span>Player 2</span>
          <HealthBar health={p2Health} maxHealth={3} />
          <div className="text-sm mt-1">{p2Health}/3</div>
        </div>
      </div>
      
      {!gameOver ? (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="w-full max-w-lg bg-gray-800 rounded-xl shadow-lg p-6 border border-green-700"
        >
          <div className="mb-2 text-lg font-bold text-center">Round {round}</div>
          <div className="flex gap-4 mb-4">
            <div className="flex flex-col items-center flex-1">
              <div className="mb-2 text-green-300">Player 1 Move</div>
              <div className="flex gap-2">
                {RPS.map(move => (
                  <button
                    key={move}
                    className={`px-4 py-2 rounded font-bold shadow ${
                      p1Move === move 
                        ? 'bg-yellow-600 text-black' 
                        : 'bg-gray-700 text-white hover:bg-gray-600'
                    } ${
                      animating || p1Move || gameOver
                        ? 'opacity-50 pointer-events-none' 
                        : ''
                    }`}
                    onClick={() => handleMove(1, move)}
                  >
                    {move}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col items-center flex-1">
              <div className="mb-2 text-green-300">Player 2 Move</div>
              <div className="flex gap-2">
                {RPS.map(move => (
                  <button
                    key={move}
                    className={`px-4 py-2 rounded font-bold shadow ${
                      p2Move === move 
                        ? 'bg-yellow-600 text-black' 
                        : 'bg-gray-700 text-white hover:bg-gray-600'
                    } ${
                      animating || p2Move || gameOver
                        ? 'opacity-50 pointer-events-none' 
                        : ''
                    }`}
                    onClick={() => handleMove(2, move)}
                  >
                    {move}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <button
            className={`mt-4 px-8 py-3 rounded shadow font-bold w-full ${
              !p1Move || !p2Move || reveal || animating || p1Health === 0 || p2Health === 0
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white'
            }`}
            disabled={!p1Move || !p2Move || reveal || animating || p1Health === 0 || p2Health === 0}
            onClick={handleReveal}
          >
            Reveal Moves
          </button>
          
          <div className="mt-4 w-full h-2 bg-gray-700 rounded-full">
            <motion.div
              initial={false}
              animate={{ width: `${((round - 1) / 5) * 100}%` }}
              className="h-full bg-yellow-500 rounded-full"
            />
          </div>
        </motion.div>
      ) : (
        /* Game Over Screen */
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-lg bg-gray-800 rounded-xl shadow-lg p-8 border border-green-700 text-center"
        >
          <h2 className="text-3xl font-bold mb-4">
            {winner === 'player1' ? (
              <span className="text-green-400">🎉 Player 1 Wins! 🎉</span>
            ) : (
              <span className="text-red-400">😞 Player 2 Wins! 😞</span>
            )}
          </h2>
          
          {isLiveMode && (
            <div className="bg-yellow-900 text-yellow-300 px-4 py-2 rounded-lg mb-4 font-bold inline-block">
              Stake: {stakeAmount} TEST • Winner receives payout
            </div>
          )}
          
          <p className="text-xl text-gray-300 mb-6">
            {winner === 'player1' 
              ? 'Congratulations on your victory!' 
              : 'Better luck next time!'}
          </p>
          
          <button
            onClick={handleReturnHome}
            className="bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
          >
            Return to Home
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default SkillArena;