import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import Navbar from './layout/Navbar';
import Carousel from './Carousel';
import SpectateList from './SpectateList';
import AsidePanel from './AsidePanel';
import { motion } from 'framer-motion';
import TournamentCreation from './tournaments/TournamentCreation';

const HomePage: React.FC = () => {
  const { connected } = useWallet();
  const navigate = useNavigate();
  const [particles, setParticles] = useState<Array<{
    id: number;
    x: number;
    y: number;
    size: number;
    opacity: number;
    color: string;
  }>>([]);

  // Initialize background particles
  useEffect(() => {
    const initialParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 20 + 10,
      opacity: Math.random() * 0.5 + 0.2,
      color: Math.random() > 0.5 ? '#008000' : '#FFD700'
    }));
    
    setParticles(initialParticles);
    
    // Animation loop
    let animationFrameId: number;
    
    const animate = () => {
      setParticles(prev => 
        prev.map(particle => {
          let newX = particle.x + (Math.random() - 0.5) * 2;
          let newY = particle.y + (Math.random() - 0.5) * 2;
          
          // Bounce off edges
          if (newX <= 0 || newX >= window.innerWidth) {
            newX = particle.x;
          }
          
          if (newY <= 0 || newY >= window.innerHeight) {
            newY = particle.y;
          }
          
          return {
            ...particle,
            x: newX,
            y: newY
          };
        })
      );
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animationFrameId = requestAnimationFrame(animate);
    
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-green-900 to-black">
      {/* Animated background */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        {/* Particles */}
        {particles.map(particle => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full"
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
            animate={{
              scale: [1, 1.1, 1],
              opacity: [particle.opacity, particle.opacity * 1.5, particle.opacity]
            }}
            transition={{
              duration: 3 + Math.random() * 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
        
        {/* Floating blobs */}
        <motion.div 
          className="absolute top-10 left-10 w-64 h-64 bg-green-500 rounded-full mix-blend-soft-light filter blur-3xl"
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -50, 20, 0],
            scale: [1, 1.1, 0.9, 1]
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          style={{ opacity: 0.2 }}
        />
        <motion.div 
          className="absolute top-20 right-10 w-72 h-72 bg-yellow-500 rounded-full mix-blend-soft-light filter blur-3xl"
          animate={{
            x: [0, -20, 30, 0],
            y: [0, 20, -30, 0],
            scale: [1, 0.9, 1.1, 1]
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
          style={{ opacity: 0.2 }}
        />
        <motion.div 
          className="absolute bottom-10 left-1/2 w-80 h-80 bg-green-600 rounded-full mix-blend-soft-light filter blur-3xl"
          animate={{
            x: [0, 20, -30, 0],
            y: [0, -30, 20, 0],
            scale: [1, 1.1, 0.9, 1]
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 4
          }}
          style={{ opacity: 0.2 }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navbar */}
        <Navbar />

        {/* Main content */}
        <main className="flex-grow container mx-auto px-4 py-8">
          {!connected ? (
            // Landing content for unconnected users
            <div className="flex flex-col items-center justify-center min-h-[70vh]">
              <div className="text-center mb-12">
                <motion.h1 
                  className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-yellow-400 mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  ⚔️ COIN COLISEUM ⚔️
                </motion.h1>
                <motion.p 
                  className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto"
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
                    className="!bg-green-700 !text-white hover:!bg-green-600 !rounded-lg !px-8 !py-4 !text-lg !font-bold" 
                  />
                </motion.div>
              </div>
            </div>
          ) : (
            // Home content for connected users
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Main content area */}
              <div className="lg:col-span-3 space-y-8">
                {/* Tournament creation section */}
                <motion.section 
                  className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <TournamentCreation />
                </motion.section>

                {/* Carousel section */}
                <motion.section 
                  className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <h2 className="text-3xl font-bold text-yellow-400 mb-6 flex items-center">
                    <span>🎪 Arena Games</span>
                  </h2>
                  <Carousel />
                </motion.section>

                {/* Spectate section */}
                <motion.section 
                  className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <h2 className="text-3xl font-bold text-yellow-400 mb-6 flex items-center">
                    <span>👁️ Live Battles</span>
                  </h2>
                  <SpectateList />
                </motion.section>
              </div>

              {/* Aside panel */}
              <motion.div 
                className="lg:col-span-1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
              >
                <AsidePanel />
              </motion.div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default HomePage;