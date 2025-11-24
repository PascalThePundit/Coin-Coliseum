import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion, AnimatePresence } from 'framer-motion';

interface JoinTournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoin: (data: {
    code: string;
    stake: number;
  }) => void;
}

const JoinTournamentModal: React.FC<JoinTournamentModalProps> = ({ 
  isOpen, 
  onClose,
  onJoin
}) => {
  const { publicKey } = useWallet();
  const [code, setCode] = useState('');
  const [stake, setStake] = useState(0.1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!publicKey) {
      setError('Please connect your wallet first');
      return;
    }
    
    if (!code.trim()) {
      setError('Please enter a tournament code');
      return;
    }
    
    if (stake < 0.01) {
      setError('Minimum stake is 0.01 TEST');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // In a real implementation, this would:
      // 1. Verify the tournament code exists on-chain
      // 2. Check if the stake amount matches
      // 3. Escrow the stake amount
      // 4. Add user to participants list
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      onJoin({
        code,
        stake
      });
    } catch (err) {
      setError('Failed to join tournament. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-gray-800 rounded-xl p-6 w-full max-w-md border border-purple-500"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Join Tournament</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Tournament Code */}
              <div>
                <label className="block text-gray-300 font-medium mb-2">
                  Tournament Code
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Enter tournament code"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                  required
                />
              </div>

              {/* Stake Amount */}
              <div>
                <label className="block text-gray-300 font-medium mb-2">
                  Stake Amount (TEST)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={stake}
                    onChange={(e) => setStake(parseFloat(e.target.value) || 0)}
                    min="0.01"
                    step="0.01"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <span className="text-yellow-400 font-bold">◎</span>
                  </div>
                </div>
                <p className="text-gray-400 text-sm mt-1">
                  Must match tournament requirements
                </p>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-500 hover:to-purple-700 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div>
                      Joining...
                    </div>
                  ) : (
                    'JOIN TOURNAMENT'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default JoinTournamentModal;