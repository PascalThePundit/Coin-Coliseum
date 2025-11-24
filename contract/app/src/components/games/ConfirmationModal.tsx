import React from 'react';
import { motion } from 'framer-motion';

interface ConfirmationModalProps {
  gameId: string;
  gameTitle: string;
  gameIcon: string;
  stakeAmount: number;
  opponent: { id: string; name: string; avatar: string };
  onConfirm: () => void;
  onCancel: () => void;
  confirming: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ 
  gameId,
  gameTitle,
  gameIcon,
  stakeAmount, 
  opponent, 
  onConfirm, 
  onCancel,
  confirming
}) => {

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-gray-900 rounded-xl p-6 border border-gray-700 max-w-md w-full"
      >
        <div className="text-center">
          <div className="text-5xl mb-4">⚔️</div>
          <h2 className="text-2xl font-bold text-yellow-400 mb-2">Ready for Battle?</h2>
          <p className="text-gray-300 mb-6">
            Both players have confirmed. The game will start shortly!
          </p>
          
          <div className="flex items-center justify-center mb-4">
            <span className="text-4xl mr-3">{gameIcon}</span>
            <h3 className="text-xl font-bold text-white">{gameTitle}</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400">Your Stake</p>
              <p className="text-xl font-bold text-green-400">{stakeAmount} TEST</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400">Total Pot</p>
              <p className="text-xl font-bold text-yellow-400">{stakeAmount * 2} TEST</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between bg-gray-800 rounded-lg p-4 mb-6">
            <div className="text-center">
              <div className="text-3xl mb-2">🥷</div>
              <p className="font-bold text-white">You</p>
            </div>
            <div className="text-2xl text-gray-500">VS</div>
            <div className="text-center">
              <div className="text-3xl mb-2">{opponent.avatar}</div>
              <p className="font-bold text-white">{opponent.name}</p>
            </div>
          </div>
          
          <div className="flex justify-center space-x-3">
            <button
              onClick={onCancel}
              disabled={confirming}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={confirming}
              className="bg-green-700 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 flex items-center"
            >
              {confirming ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  Starting...
                </>
              ) : (
                'START GAME'
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ConfirmationModal;