import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CreateTournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: {
    stake: number;
    competitors: number;
    participate: boolean;
  }) => void;
}

const CreateTournamentModal: React.FC<CreateTournamentModalProps> = ({ 
  isOpen, 
  onClose,
  onCreate
}) => {
  const { publicKey } = useWallet();
  const [stake, setStake] = useState(0.1);
  const [competitors, setCompetitors] = useState(8);
  const [participate, setParticipate] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!publicKey) {
      setError('Please connect your wallet first');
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
      // 1. Create a tournament contract on-chain
      // 2. Escrow the stake amount
      // 3. Generate a unique tournament code
      // 4. Save metadata on-chain
      
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      onCreate({
        stake,
        competitors,
        participate
      });
    } catch (err) {
      setError('Failed to create tournament. Please try again.');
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
            className="bg-gray-800 rounded-xl p-6 w-full max-w-md border border-green-500"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Create Tournament</h2>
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
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <span className="text-yellow-400 font-bold">◎</span>
                  </div>
                </div>
                <p className="text-gray-400 text-sm mt-1">
                  Prize pool: {(stake * competitors).toFixed(2)} TEST
                </p>
              </div>

              {/* Number of Competitors */}
              <div>
                <label className="block text-gray-300 font-medium mb-2">
                  Number of Competitors
                </label>
                <select
                  value={competitors}
                  onChange={(e) => setCompetitors(parseInt(e.target.value))}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {[2, 4, 8, 16, 32].map((num) => (
                    <option key={num} value={num}>{num} players</option>
                  ))}
                </select>
              </div>

              {/* Participation Option */}
              <div>
                <label className="block text-gray-300 font-medium mb-3">
                  Participation
                </label>
                <div className="space-y-3">
                  <label className="flex items-center p-3 bg-gray-700 rounded-lg border border-gray-600 hover:border-green-500 cursor-pointer">
                    <input
                      type="radio"
                      name="participate"
                      checked={participate}
                      onChange={() => setParticipate(true)}
                      className="h-4 w-4 text-green-500 focus:ring-green-500"
                    />
                    <div className="ml-3">
                      <span className="block font-medium text-white">Participate & Host</span>
                      <span className="block text-gray-400 text-sm">
                        Join the tournament as a player and host
                      </span>
                    </div>
                  </label>
                  
                  <label className="flex items-center p-3 bg-gray-700 rounded-lg border border-gray-600 hover:border-green-500 cursor-pointer">
                    <input
                      type="radio"
                      name="participate"
                      checked={!participate}
                      onChange={() => setParticipate(false)}
                      className="h-4 w-4 text-green-500 focus:ring-green-500"
                    />
                    <div className="ml-3">
                      <span className="block font-medium text-white">Host Only</span>
                      <span className="block text-gray-400 text-sm">
                        Create tournament but don't participate
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div>
                      Creating...
                    </div>
                  ) : (
                    'CREATE TOURNAMENT'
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

export default CreateTournamentModal;