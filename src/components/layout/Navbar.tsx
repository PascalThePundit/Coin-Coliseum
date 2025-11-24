import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { motion } from 'framer-motion';
import { useTokenBalance } from '../../utils/token';

const Navbar: React.FC = () => {
  const { connected, publicKey } = useWallet();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  
  // Get token balance
  const { balance: tokenBalance, loading: tokenLoading } = useTokenBalance(
    process.env.REACT_APP_TOKEN_MINT_ADDRESS || ''
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Generate username from public key
  const getUsername = () => {
    if (!publicKey) return 'Guest';
    
    const key = publicKey.toBase58();
    const prefix = key.substring(0, 4);
    const suffix = key.substring(key.length - 4);
    return `${prefix}...${suffix}`;
  };

  return (
    <nav className="coliseum-bg border-b-2 border-green-800 py-4 px-6">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Left side - Logo and Desktop Navigation */}
        <div className="flex items-center space-x-8">
          <Link to="/home" className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-yellow-500 flex items-center justify-center">
              <span className="text-black font-bold text-xl">⚔️</span>
            </div>
            <span className="text-2xl font-bold text-yellow-400 hidden md:block">COIN COLISEUM</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-6">
            <Link 
              to="/home" 
              className="text-white hover:text-yellow-400 font-medium transition-colors"
            >
              Arena
            </Link>
            <Link 
              to="/freeplay" 
              className="text-white hover:text-yellow-400 font-medium transition-colors"
            >
              Free Play
            </Link>
            <Link 
              to="/leaderboard" 
              className="text-white hover:text-yellow-400 font-medium transition-colors"
            >
              Leaderboard
            </Link>
            <Link 
              to="/tournaments" 
              className="text-white hover:text-yellow-400 font-medium transition-colors"
            >
              Tournaments
            </Link>
          </div>
        </div>

        {/* Right side - Profile, Wallet, and Mobile Menu Button */}
        <div className="flex items-center space-x-4">
          {connected ? (
            <>
              {/* Profile section */}
              <div className="relative hidden md:block" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                    <span className="text-white font-bold">
                      {getUsername().charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-white font-medium hidden lg:block">{getUsername()}</span>
                  <svg 
                    className={`w-4 h-4 text-white transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown menu */}
                {dropdownOpen && (
                  <motion.div 
                    className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg py-2 z-50 border border-gray-700"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Link 
                      to="/nft-collection" 
                      className="block px-4 py-2 text-white hover:bg-gray-700 transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      NFT Collection
                    </Link>
                    <Link 
                      to="/transactions" 
                      className="block px-4 py-2 text-white hover:bg-gray-700 transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Transaction History
                    </Link>
                    <Link 
                      to="/games" 
                      className="block px-4 py-2 text-white hover:bg-gray-700 transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Game History
                    </Link>
                    <Link 
                      to="/profile" 
                      className="block px-4 py-2 text-white hover:bg-gray-700 transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Edit Profile
                    </Link>
                    <div className="border-t border-gray-700 my-1"></div>
                    <button 
                      onClick={() => {
                        setDropdownOpen(false);
                        // Handle logout logic would go here
                      }}
                      className="block w-full text-left px-4 py-2 text-white hover:bg-red-600 transition-colors"
                    >
                      Logout
                    </button>
                  </motion.div>
                )}
              </div>

              {/* Wallet section */}
              <div className="hidden md:flex items-center space-x-2 bg-gray-800 px-4 py-2 rounded-lg">
                <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                  <span className="text-white text-xs">◎</span>
                </div>
                <span className="text-white font-medium">
                  {tokenLoading ? 'Loading...' : `${tokenBalance.toFixed(2)} TEST`}
                </span>
              </div>
            </>
          ) : null}

          {/* Wallet connect button */}
          <WalletMultiButton 
            className="!bg-green-700 !text-white hover:!bg-green-600 !rounded-lg !px-4 !py-2 !font-medium hidden md:block" 
          />

          {/* Mobile menu button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-white focus:outline-none"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div 
          ref={mobileMenuRef}
          className="md:hidden mt-4 pb-4"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.3 }}
        >
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link 
              to="/home" 
              className="text-white block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              Arena
            </Link>
            <Link 
              to="/freeplay" 
              className="text-white block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              Free Play
            </Link>
            <Link 
              to="/nft-collection" 
              className="text-white block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              NFT Collection
            </Link>
            <Link 
              to="/leaderboard" 
              className="text-white block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              Leaderboard
            </Link>
            <Link 
              to="/tournaments" 
              className="text-white block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              Tournaments
            </Link>
            
            {connected ? (
              <>
                <div className="border-t border-gray-700 my-2"></div>
                <div className="flex items-center px-3 py-2">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center mr-3">
                    <span className="text-white font-bold">
                      {getUsername().charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-white font-medium">{getUsername()}</p>
                    <p className="text-gray-400 text-sm">
                      {tokenLoading ? 'Loading...' : `${tokenBalance.toFixed(2)} TEST`}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    // Handle logout logic would go here
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-white hover:bg-red-600 rounded-md font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="px-3 py-2">
                <WalletMultiButton 
                  className="!bg-green-700 !text-white hover:!bg-green-600 !rounded-lg !px-4 !py-2 !font-medium !w-full" 
                />
              </div>
            )}
          </div>
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar;