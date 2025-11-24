import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { motion } from 'framer-motion';
import { useBalance } from '../../utils/anchor';
import { formatTokenAmount } from '../../utils/currency';

const Navbar: React.FC = () => {
  const { connected, publicKey } = useWallet();
  const { balance, loading } = useBalance();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Navigation items
  const navItems = [
    { name: 'Home', path: '/home' },
    { name: 'Arena', path: '/arena' },
    { name: 'Tournaments', path: '/tournaments/host' },
    { name: 'Leaderboard', path: '/leaderboard' },
    { name: 'Games', path: '/games' },
    { name: 'Transactions', path: '/transactions' },
  ];

  return (
    <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left side - Logo and navigation */}
          <div className="flex items-center">
            <Link to="/home" className="flex-shrink-0 flex items-center">
              <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-yellow-400">
                ⚔️ COIN COLISEUM
              </span>
            </Link>
            
            {/* Desktop navigation */}
            <div className="hidden md:block ml-10">
              <div className="flex space-x-4">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      location.pathname.startsWith(item.path)
                        ? 'bg-gray-800 text-white'
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right side - Wallet and profile */}
          <div className="flex items-center">
            {connected && publicKey && (
              <div className="hidden md:flex items-center space-x-4 mr-4">
                <div className="bg-gray-800 rounded-lg px-4 py-2 border border-gray-700">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <div>
                      <p className="text-xs text-gray-400">Balance</p>
                      <p className="text-sm font-bold text-white">
                        {loading ? (
                          <span className="animate-pulse">Loading...</span>
                        ) : (
                          formatTokenAmount(balance.tokenBalance || 0)
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <WalletMultiButton 
              className="!bg-green-700 !text-white hover:!bg-green-600 !rounded-lg !px-4 !py-2 !text-sm !font-bold" 
            />
            
            {/* Mobile menu button */}
            <div className="md:hidden ml-2">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none"
              >
                <span className="sr-only">Open main menu</span>
                {!isMenuOpen ? (
                  <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                ) : (
                  <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <motion.div 
          className="md:hidden"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-900 border-t border-gray-800">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  location.pathname.startsWith(item.path)
                    ? 'bg-gray-800 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            
            {connected && publicKey && (
              <div className="pt-4 pb-3 border-t border-gray-800">
                <div className="flex items-center px-5">
                  <div className="bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 w-full">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-400">Balance</p>
                        <p className="text-sm font-bold text-white">
                          {loading ? (
                            <span className="animate-pulse">Loading...</span>
                          ) : (
                            formatTokenAmount(balance.tokenBalance || 0)
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar;