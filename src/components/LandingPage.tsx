import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { motion } from 'framer-motion';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { connected } = useWallet();

  // Redirect to home if already connected
  React.useEffect(() => {
    if (connected) {
      navigate('/home');
    }
  }, [connected, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
      <motion.div 
        className="text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.h1 
          className="text-6xl font-bold text-coliseum-gold mb-4"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 10 }}
        >
          ⚔️ COIN COLISEUM ⚔️
        </motion.h1>
        <motion.p 
          className="text-2xl text-gray-300 mb-8 max-w-3xl mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Battle your favorite meme coins in epic best-of-3 duels with real stakes!
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <WalletMultiButton 
            className="!bg-coliseum-gold !text-black hover:!bg-yellow-400 !font-bold !py-4 !px-8 !text-xl !rounded-lg" 
          />
        </motion.div>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
      >
        <motion.div 
          className="coliseum-bg p-6 rounded-lg shadow-2xl border border-gray-700"
          whileHover={{ y: -10, scale: 1.03 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="text-5xl mb-4">🎲</div>
          <h3 className="text-2xl font-bold text-white mb-2">Luck Arena</h3>
          <p className="text-gray-300">
            Best-of-10 with SUDDEN DEATH! Test your luck in the ultimate coin battle.
          </p>
        </motion.div>

        <motion.div 
          className="coliseum-bg p-6 rounded-lg shadow-2xl border border-gray-700"
          whileHover={{ y: -10, scale: 1.03 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="text-5xl mb-4">✊</div>
          <h3 className="text-2xl font-bold text-white mb-2">Rock Paper Scissors</h3>
          <p className="text-gray-300">
            First to 3 wins with commit-reveal strategy. Classic game, high stakes!
          </p>
        </motion.div>

        <motion.div 
          className="coliseum-bg p-6 rounded-lg shadow-2xl border border-gray-700"
          whileHover={{ y: -10, scale: 1.03 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="text-5xl mb-4">🎯</div>
          <h3 className="text-2xl font-bold text-white mb-2">Grab & Go</h3>
          <p className="text-gray-300">
            1-minute tap fest! Collect coins, avoid bombs in this fast-paced game.
          </p>
        </motion.div>
      </motion.div>

      <motion.div 
        className="mt-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <p className="text-gray-400 mb-4">
          Powered by Coin Coliseum • Instant Settlements • Provably Fair
        </p>
        <div className="flex justify-center space-x-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-coliseum-gold">⚡</div>
            <p className="text-gray-300 text-sm">Fast</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-coliseum-gold">🔒</div>
            <p className="text-gray-300 text-sm">Secure</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-coliseum-gold">💸</div>
            <p className="text-gray-300 text-sm">Rewards</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LandingPage;