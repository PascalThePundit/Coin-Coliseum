import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWallet } from '@solana/wallet-adapter-react';
import { useTokenBalance } from '../../utils/token';
import { useNavigate } from 'react-router-dom';

interface GameModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: number;
  gameData: {
    player1: string;
    player2: string;
    stake: number;
    mode: 'Skill' | 'Luck';
  };
}

const GameModeModal: React.FC<GameModeModalProps> = ({ isOpen, onClose, gameId, gameData }) => {
  const { connected } = useWallet();
  const { balance: tokenBalance, loading: tokenLoading } = useTokenBalance(
    process.env.REACT_APP_TOKEN_MINT_ADDRESS || ''
  );
  const [stakeAmount, setStakeAmount] = useState<string>(gameData.stake.toString());
  const [showStakeInput, setShowStakeInput] = useState(false);
  const navigate = useNavigate();

  const handlePlayWithAI = () => {
    // For AI mode, record results in Firebase/Supabase (simplified for now)
    // Navigate to free play mode
    navigate(`/freeplay`);
    onClose();
  };

  const handlePlayLive = () => {
    if (!connected) {
      // Show wallet connection prompt
      alert('Please connect your wallet first');
      return;
    }
    
    const stake = parseFloat(stakeAmount);
    if (isNaN(stake) || stake <= 0) {
      alert('Please enter a valid stake amount');
      return;
    }
    
    if (stake > tokenBalance) {
      alert(`Insufficient TEST tokens. Your balance: ${tokenBalance.toFixed(2)} TEST`);
      return;
    }
    
    // For live mode, interact with Solana smart contract to:
    // 1. Lock tokens
    // 2. Pair players
    // 3. Release payout to winner
    // Navigate to staked game mode
    navigate(`/${gameData.mode.toLowerCase()}/live/${gameId}`, { 
      state: { stakeAmount: stake } 
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black bg-opacity-70"
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative bg-gradient-to-b from-gray-800 to-black rounded-2xl border border-green-700 p-6 w-full max-w-md z-10"
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-yellow-400">Choose Game Mode</h2>
              <button 
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Game Info */}
            <div className="bg-gray-900 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center mb-3">
                <div className="bg-green-900 text-green-300 text-xs font-bold px-2 py-1 rounded">
                  {gameData.mode} Arena
                </div>
                <div className="bg-yellow-900 text-yellow-300 text-xs font-bold px-2 py-1 rounded">
                  {gameData.stake} TEST
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center mx-auto mb-2">
                    <span className="text-white font-bold">
                      {gameData.player1.charAt(0)}
                    </span>
                  </div>
                  <div className="text-white text-sm font-medium truncate max-w-[90px]">
                    {gameData.player1}
                  </div>
                </div>
                
                <div className="text-green-400 font-bold text-lg">VS</div>
                
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center mx-auto mb-2">
                    <span className="text-white font-bold">
                      {gameData.player2.charAt(0)}
                    </span>
                  </div>
                  <div className="text-white text-sm font-medium truncate max-w-[90px]">
                    {gameData.player2}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Mode Buttons */}
            {!showStakeInput ? (
              <div className="space-y-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePlayWithAI}
                  className="w-full bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white font-bold py-6 px-6 rounded-xl text-xl flex items-center justify-center transition-all"
                >
                  <span className="text-3xl mr-3">🎮</span>
                  Play with AI (Free)
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowStakeInput(true)}
                  className="w-full bg-gradient-to-r from-yellow-600 to-yellow-800 hover:from-yellow-500 hover:to-yellow-700 text-white font-bold py-6 px-6 rounded-xl text-xl flex items-center justify-center transition-all"
                >
                  <span className="text-3xl mr-3">⚡</span>
                  Play Live (Stake Required)
                </motion.button>
              </div>
            ) : (
              /* Stake Input */
              <div className="space-y-4">
                <div>
                  <label className="block text-green-300 font-medium mb-2">
                    Stake Amount (TEST)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={stakeAmount}
                      onChange={(e) => setStakeAmount(e.target.value)}
                      className="w-full bg-gray-700 border border-green-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Enter stake amount"
                      min="0"
                      step="0.1"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-green-400 font-bold">
                      TEST
                    </div>
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    Your balance: {tokenLoading ? 'Loading...' : `${tokenBalance.toFixed(2)} TEST`}
                  </div>
                  {stakeAmount && !isNaN(parseFloat(stakeAmount)) && parseFloat(stakeAmount) > tokenBalance && (
                    <div className="text-sm text-red-400 mt-1">
                      Insufficient balance! Please enter a lower amount.
                    </div>
                  )}
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowStakeInput(false)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePlayLive}
                    disabled={tokenLoading || (stakeAmount && isNaN(parseFloat(stakeAmount))) || parseFloat(stakeAmount) > tokenBalance}
                    className="flex-1 bg-gradient-to-r from-yellow-600 to-yellow-800 hover:from-yellow-500 hover:to-yellow-700 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50"
                  >
                    Confirm Stake
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default GameModeModal;