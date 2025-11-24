
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import casinoIdle from '../assets/casino-idle.json';
import casinoWin from '../assets/casino-win.json';
import drumrollSound from '../assets/drumroll.mp3';
import trumpetSound from '../assets/trumpet.mp3';
import Jazzicon from 'react-jazzicon';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';

const MAX_ROUNDS = 10;

const LuckArena: React.FC = () => {
  const navigate = useNavigate();
  const [round, setRound] = useState(1);
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [banner, setBanner] = useState<string>('');
  const [animating, setAnimating] = useState(false);
  const [p1Roll, setP1Roll] = useState<number | null>(null);
  const [p2Roll, setP2Roll] = useState<number | null>(null);
  const [reveal, setReveal] = useState(false);
  const [suddenDeath, setSuddenDeath] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const drumrollAudio = useRef<HTMLAudioElement | null>(null);
  const trumpetAudio = useRef<HTMLAudioElement | null>(null);

  React.useEffect(() => {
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
      const p1 = Math.ceil(Math.random() * 6);
      const p2 = Math.ceil(Math.random() * 6);
      setP1Roll(p1);
      setP2Roll(p2);
      setReveal(true);
      if (p1 > p2) {
        setBanner('Player 1 Wins Round!');
        setP1Score(s => s + 1);
      } else if (p2 > p1) {
        setBanner('Player 2 Wins Round!');
        setP2Score(s => s + 1);
      } else {
        setBanner('Draw!');
      }
      setTimeout(() => {
        if (suddenDeath) {
          if (p1 !== p2) {
            setBanner(p1 > p2 ? 'Player 1 Wins the Duel!' : 'Player 2 Wins the Duel!');
            trumpetAudio.current?.play();
            setGameOver(true);
            setAnimating(false);
            return;
          } else {
            setBanner('SUDDEN DEATH — Again!');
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
    setP2Roll(null);
    setReveal(false);
    if (!suddenDeath && round === MAX_ROUNDS) {
      if (p1Score === p2Score) {
        setSuddenDeath(true);
        setBanner('SUDDEN DEATH');
      } else {
        const winner = p1Score > p2Score ? 'player1' : 'player2';
        setBanner(winner === 'player1' ? 'Player 1 Wins!' : 'Player 2 Wins!');
        trumpetAudio.current?.play();
        setGameOver(true);
      }
    }
  };

  // Progress bar component
  const ProgressBar = ({ round }: { round: number }) => (
    <div className="w-full h-2 bg-gray-200 rounded-full mt-4">
      <motion.div
        initial={false}
        animate={{ width: `${((round - 1) / MAX_ROUNDS) * 100}%` }}
        className="h-full bg-blue-500"
      />
    </div>
  );

  // Score bar component
  const ScoreBar = ({ score }: { score: number }) => (
    <div className="w-32 h-4 bg-gray-300 rounded-full overflow-hidden mb-2">
      <motion.div
        initial={false}
        animate={{ width: `${(score / MAX_ROUNDS) * 100}%` }}
        className="h-full bg-green-500"
      />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-900 to-blue-700 relative">

      <AnimatePresence>
        {banner && (
          <motion.div
            key={banner}
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            className="absolute top-12 left-1/2 -translate-x-1/2 bg-blue-700 text-white px-8 py-3 rounded shadow text-2xl font-bold z-10"
          >
            {banner}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {suddenDeath && (
          <motion.div
            key="sudden"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-40"
          >
            <div className="text-5xl font-extrabold text-yellow-300 drop-shadow-lg animate-pulse">
              ⚡ SUDDEN DEATH ⚔️
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.h2 initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-4xl font-bold mb-4">Luck Arena — Best of 10</motion.h2>
      <div className="flex gap-8 items-center mb-8">
        <div className="flex flex-col items-center">
          <Lottie animationData={reveal && p1Roll && p1Roll > (p2Roll ?? 0) ? casinoWin : casinoIdle} style={{ width: 120, height: 120 }} />
          <span>Player 1</span>
          <ScoreBar score={p1Score} />
        </div>
        <span className="text-4xl">🎲</span>
        <div className="flex flex-col items-center">
          <Lottie animationData={reveal && p2Roll && p2Roll > (p1Roll ?? 0) ? casinoWin : casinoIdle} style={{ width: 120, height: 120 }} />
          <span>Player 2</span>
          <ScoreBar score={p2Score} />
        </div>
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-lg bg-white rounded shadow p-6">
        {gameOver ? (
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">
              {p1Score > p2Score ? '🎉 Player 1 Wins! 🎉' : '😞 Player 2 Wins! 😞'}
            </h2>
            <p className="text-xl text-gray-700 mb-6">
              Final Score: {p1Score} - {p2Score}
            </p>
            <button
              onClick={() => navigate('/home')}
              className="bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              Return to Home
            </button>
          </div>
        ) : (
          <>
            <div className="mb-2 text-lg font-bold">Round {round <= MAX_ROUNDS ? round : 'Sudden Death'}</div>
            <div className="flex gap-4 mb-4 items-center justify-center">
              <div className="flex flex-col items-center flex-1">
                <div className="mb-2">Player 1 Roll</div>
                <div className="text-2xl font-mono">{reveal && p1Roll ? p1Roll : '-'}</div>
              </div>
              <div className="flex flex-col items-center flex-1">
                <div className="mb-2">Player 2 Roll</div>
                <div className="text-2xl font-mono">{reveal && p2Roll ? p2Roll : '-'}</div>
              </div>
            </div>
            <button
              className="mt-4 px-8 py-3 bg-green-500 text-white rounded shadow hover:bg-green-600 font-bold"
              disabled={animating}
              onClick={handleRoll}
            >{suddenDeath ? 'Roll — Sudden Death' : (round <= MAX_ROUNDS ? 'Roll Dice' : 'Game Over')}</button>
            <ProgressBar round={round <= MAX_ROUNDS ? round : MAX_ROUNDS} />
          </>
        )}
      </motion.div>
    </div>
  );
};

export default LuckArena;
