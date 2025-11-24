import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface MatchConfirmationProps {
  gameId: string;
  gameTitle: string;
  gameIcon: string;
  stake: number;
  opponent: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const MatchConfirmation: React.FC<MatchConfirmationProps> = ({ 
  gameId, 
  gameTitle, 
  gameIcon, 
  stake, 
  opponent,
  onConfirm,
  onCancel
}) => {
  const [countdown, setCountdown] = useState(15); // 15 second countdown
  const [confirmed, setConfirmed] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) {
      // Auto-cancel if countdown expires
      onCancel();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, onCancel]);

  const handleConfirm = () => {
    setConfirmed(true);
    onConfirm();
  };

  return (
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
          <div className="flex items-center">
            <span className="text-3xl mr-3">{gameIcon}</span>
            <h2 className="text-2xl font-bold text-white">Match Found!</h2>
          </div>
        </div>

        <div className="text-center py-4">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-emerald-700 flex items-center justify-center">
                <span className="text-4xl">⚔️</span>
              </div>
            </div>
          </div>

          <h3 className="text-xl font-bold text-white mb-2">Ready to Battle?</h3>
          <p className="text-gray-400 mb-6">
            You've been matched with <span className="text-green-400 font-bold">{opponent}</span>
          </p>

          <div className="bg-gray-700 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-gray-400 text-sm">Game</p>
                <p className="text-white font-bold">{gameTitle}</p>
              </div>
              <div className="text-center">
                <p className="text-gray-400 text-sm">Stake</p>
                <p className="text-yellow-400 font-bold">{stake.toFixed(2)} TEST</p>
              </div>
            </div>
          </div>

          <div className="text-sm text-gray-400 mb-6">
            <p>Both players must confirm to start the game</p>
            <p className="mt-1">Waiting for opponent confirmation...</p>
          </div>

          <div className="mb-6">
            <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${(countdown / 15) * 100}%` }}
              ></div>
            </div>
            <div className="text-center text-sm text-gray-400">
              {countdown} seconds remaining
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={onCancel}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
            >
              Decline
            </button>
            <button
              onClick={handleConfirm}
              disabled={confirmed}
              className={`flex-1 font-bold py-3 px-4 rounded-lg transition-colors ${
                confirmed
                  ? 'bg-green-700 text-gray-300'
                  : 'bg-green-600 hover:bg-green-500 text-white'
              }`}
            >
              {confirmed ? 'Confirmed!' : 'Confirm & Start'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default MatchConfirmation;