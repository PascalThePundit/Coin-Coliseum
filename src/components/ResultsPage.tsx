
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import gladiatorAttack from '../assets/gladiator-attack.json';
import casinoWin from '../assets/casino-win.json';
import trumpetSound from '../assets/trumpet.mp3';

const ResultsPage: React.FC = () => {
  // Simulated state for demo
  const mode = 'skill'; // or 'luck'
  const winner = 'Player 1';
  const score = mode === 'skill' ? '3-2' : '6-5';
  const rounds = mode === 'skill' ? ['P1','P2','Draw','P1','P1'] : ['P1','P2','P2','P1','P1','P2','P1','P2','P1','P1'];
  const showSuddenDeath = false;
  const [showOverlay, setShowOverlay] = React.useState(true);
  const trumpetAudio = React.useRef<HTMLAudioElement | null>(null);

  React.useEffect(() => {
    trumpetAudio.current = new Audio(trumpetSound);
  }, []);

  React.useEffect(() => {
    trumpetAudio.current?.play();
    setTimeout(() => setShowOverlay(false), 1800);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-100 to-blue-200 relative">

      <AnimatePresence>
        {showOverlay && (
          <motion.div
            key="victory"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50"
          >
            <div className="flex flex-col items-center">
              <Lottie animationData={mode === 'skill' ? gladiatorAttack : casinoWin} style={{ width: 180, height: 180 }} />
              <div className="text-5xl font-extrabold text-yellow-400 drop-shadow-lg animate-bounce mt-4">
                {winner} Wins!
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.h2 initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-3xl font-bold mb-4">Battle Results</motion.h2>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 text-xl">
        Mode Played: <span className="font-bold">{mode === 'skill' ? 'Skill Arena (RPS)' : 'Luck Arena'}</span>
      </motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4">Final Score: <span className="font-bold">{score}</span></motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4">Winner: <span className="font-bold text-green-700">{winner}</span></motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 flex gap-2">Round History: {rounds.map((r, i) => (
        <span key={i} className={`px-2 py-1 rounded ${r==='P1'?'bg-yellow-300':'bg-red-300'} font-bold`}>{r}</span>
      ))}</motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 mt-6">
        <button className="px-4 py-2 bg-blue-500 text-white rounded shadow hover:bg-blue-600">Share Victory on X</button>
        <button className="px-4 py-2 bg-purple-500 text-white rounded shadow hover:bg-purple-600">View Battle NFT</button>
      </motion.div>
      {showSuddenDeath && (
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.7, opacity: 0 }}
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50 animate-pulse"
        >
          <div className="text-5xl font-extrabold text-yellow-400 drop-shadow-lg animate-bounce">
            ⚡ SUDDEN DEATH — One Last Fight! ⚔️
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ResultsPage;
