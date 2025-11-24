import React from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import Navbar from './layout/Navbar';
import GameGrid from './GameGrid';
import SpectateList from './SpectateList';
import AsidePanel from './AsidePanel';
import { useBackgroundAnimation } from '../hooks/useBackgroundAnimation';

const Home: React.FC = () => {
  const { connected } = useWallet();
  const particles = useBackgroundAnimation();

  return (
    <div className="min-h-screen flex flex-col bg-black">
      {/* Animated background */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        {/* Particles */}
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
        
        {/* Floating blobs */}
        <div className="absolute top-10 left-10 w-64 h-64 bg-green-500 rounded-full mix-blend-soft-light filter blur-3xl animate-blob opacity-20"></div>
        <div className="absolute top-20 right-10 w-72 h-72 bg-yellow-500 rounded-full mix-blend-soft-light filter blur-3xl animate-blob animation-delay-2000 opacity-20"></div>
        <div className="absolute bottom-10 left-1/2 w-80 h-80 bg-green-600 rounded-full mix-blend-soft-light filter blur-3xl animate-blob animation-delay-4000 opacity-20"></div>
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
                <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-yellow-400 mb-6">
                  ⚔️ COIN COLISEUM ⚔️
                </h1>
                <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                  Battle your favorite meme coins in epic best-of-3 duels with real stakes!
                </p>
                <div className="flex justify-center">
                  <WalletMultiButton 
                    className="!bg-green-700 !text-white hover:!bg-green-600 !rounded-lg !px-8 !py-4 !text-lg !font-bold" 
                  />
                </div>
              </div>
              
              {/* Features Preview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full mt-16">
                <div className="bg-gray-800 bg-opacity-80 rounded-xl p-6 border border-gray-700">
                  <div className="text-5xl mb-4">🎲</div>
                  <h3 className="text-2xl font-bold text-white mb-2">Luck Arena</h3>
                  <p className="text-gray-300">
                    Best-of-10 with sudden death mechanics
                  </p>
                </div>
                
                <div className="bg-gray-800 bg-opacity-80 rounded-xl p-6 border border-gray-700">
                  <div className="text-5xl mb-4">✊</div>
                  <h3 className="text-2xl font-bold text-white mb-2">Rock Paper Scissors</h3>
                  <p className="text-gray-300">
                    First to 3 wins with commit-reveal strategy
                  </p>
                </div>
                
                <div className="bg-gray-800 bg-opacity-80 rounded-xl p-6 border border-gray-700">
                  <div className="text-5xl mb-4">🐍</div>
                  <h3 className="text-2xl font-bold text-white mb-2">More Games</h3>
                  <p className="text-gray-300">
                    Snake, Fruit Slice, Grab & Go and more coming soon!
                  </p>
                </div>
              </div>
            </div>
          ) : (
            // Home content for connected users
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Main content area */}
              <div className="lg:col-span-3 space-y-8">
                {/* Game Grid section */}
                <section className="bg-gray-900 bg-opacity-80 rounded-xl p-6 border border-green-800">
                  <h2 className="text-3xl font-bold text-yellow-400 mb-6 flex items-center">
                    <span>🎪 Arena Games</span>
                  </h2>
                  <GameGrid />
                </section>

                {/* Spectate section */}
                <section className="bg-gray-900 bg-opacity-80 rounded-xl p-6 border border-green-800">
                  <h2 className="text-3xl font-bold text-yellow-400 mb-6 flex items-center">
                    <span>👁️ Live Battles</span>
                  </h2>
                  <SpectateList />
                </section>
              </div>

              {/* Aside panel */}
              <div className="lg:col-span-1">
                <AsidePanel />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Home;