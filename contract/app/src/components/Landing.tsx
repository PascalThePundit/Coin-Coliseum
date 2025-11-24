import React from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Lottie from 'lottie-react';
import backgroundAnimation from '../assets/animations/background.json';
import { useBackgroundAnimation } from '../hooks/useBackgroundAnimation';

const Landing: React.FC = () => {
  const { connected } = useWallet();
  const navigate = useNavigate();
  const particles = useBackgroundAnimation();

  // Redirect to home if already connected
  React.useEffect(() => {
    if (connected) {
      navigate('/home');
    }
  }, [connected, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden bg-black">
      {/* Animated background with gradient */}
      <div className="fixed inset-0 z-0">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-500 via-black to-green-900 animate-pulse"></div>
        
        {/* Lottie animation overlay */}
        <div className="absolute inset-0 opacity-30">
          <Lottie animationData={backgroundAnimation} loop={true} />
        </div>
        
        {/* Particle animation */}
        {particles.map(particle => (
          <div
            key={particle.id}
            className="absolute rounded-full animate-float"
            style={{
              left: `${particle.x}px`,
              top: `${particle.y}px`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: particle.color,
              opacity: particle.opacity,
              animationDuration: `${3 + Math.random() * 4}s`,
              animationDelay: `${Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Branding/Logo at top */}
      <div className="absolute top-8 left-0 right-0 z-10 flex justify-center">
        <motion.h1 
          className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-green-600"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          ⚔️ COIN COLISEUM ⚔️
        </motion.h1>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-full w-full">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.p 
            className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto"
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
              className="!bg-green-500 !text-black hover:!bg-green-400 !font-bold !py-4 !px-8 !text-xl !rounded-lg !shadow-lg !shadow-green-500/50 hover:!shadow-green-400/70 !transition-all !duration-300" 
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
            className="bg-black bg-opacity-50 p-6 rounded-lg shadow-2xl border border-green-800 backdrop-blur-sm"
            whileHover={{ y: -10, scale: 1.03 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="text-5xl mb-4">🎲</div>
            <h3 className="text-2xl font-bold text-green-400 mb-2">Luck Arena</h3>
            <p className="text-gray-300">
              Best-of-10 battles with sudden death mechanics
            </p>
          </motion.div>

          <motion.div 
            className="bg-black bg-opacity-50 p-6 rounded-lg shadow-2xl border border-green-800 backdrop-blur-sm"
            whileHover={{ y: -10, scale: 1.03 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="text-5xl mb-4">✊</div>
            <h3 className="text-2xl font-bold text-green-400 mb-2">Rock Paper Scissors</h3>
            <p className="text-gray-300">
              First to 3 wins with commit-reveal strategy
            </p>
          </motion.div>

          <motion.div 
            className="bg-black bg-opacity-50 p-6 rounded-lg shadow-2xl border border-green-800 backdrop-blur-sm"
            whileHover={{ y: -10, scale: 1.03 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="text-5xl mb-4">🐍</div>
            <h3 className="text-2xl font-bold text-green-400 mb-2">More Games</h3>
            <p className="text-gray-300">
              Snake, Fruit Slice, Grab & Go and more coming soon!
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
            Powered by Solana • Instant Settlements • Provably Fair
          </p>
          <div className="flex justify-center space-x-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">⚡</div>
              <p className="text-gray-300 text-sm">Fast</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">🔒</div>
              <p className="text-gray-300 text-sm">Secure</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">💸</div>
              <p className="text-gray-300 text-sm">Rewards</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Landing;