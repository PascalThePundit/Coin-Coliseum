import React, { useState } from 'react';
import { useToken } from '../hooks/useToken';

interface StakeTokensProps {
  onStake: (amount: number) => void;
  onCancel: () => void;
  minStake: number;
  maxStake?: number;
}

const StakeTokens: React.FC<StakeTokensProps> = ({ 
  onStake, 
  onCancel, 
  minStake,
  maxStake 
}) => {
  const { balance, isLoading } = useToken();
  const [stakeAmount, setStakeAmount] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleStake = () => {
    const amount = parseFloat(stakeAmount);
    
    // Validate amount
    if (isNaN(amount)) {
      setError('Please enter a valid number');
      return;
    }
    
    // Enforce minimum stake of 0.05 TEST for all live games
    const effectiveMinStake = Math.max(minStake, 0.05);
    if (amount < effectiveMinStake) {
      setError('Minimum stake is 0.05 TEST. Please increase your stake to play.');
      return;
    }
    
    if (maxStake && amount > maxStake) {
      setError(`Maximum stake is ${maxStake} TEST tokens`);
      return;
    }
    
    if (amount > (balance || 0)) {
      setError(`Insufficient balance. You have ${balance || 0} TEST tokens`);
      return;
    }
    
    setError(null);
    onStake(amount);
  };

  const handleMax = () => {
    setStakeAmount((maxStake && balance) ? 
      Math.min(maxStake, balance).toString() : 
      (balance || 0).toString());
  };

  // Enforce minimum stake of 0.05 TEST for all live games
  const effectiveMinStake = Math.max(minStake, 0.05);

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-2xl font-bold text-white mb-4">Stake TEST Tokens</h3>
      
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-300 font-medium">Stake Amount</label>
          <span className="text-gray-400 text-sm">
            Balance: {isLoading ? 'Loading...' : `${balance || 0} TEST`}
          </span>
        </div>
        
        <div className="relative">
          <input
            type="number"
            value={stakeAmount}
            onChange={(e) => setStakeAmount(e.target.value)}
            placeholder={`Min: ${effectiveMinStake} TEST`}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
            min={effectiveMinStake}
            max={maxStake}
            step="0.01"
          />
          <button
            type="button"
            onClick={handleMax}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gray-600 hover:bg-gray-500 text-white text-xs font-bold py-1 px-2 rounded"
          >
            MAX
          </button>
        </div>
        
        <div className="mt-2 text-sm text-gray-400">
          Minimum stake: {effectiveMinStake} TEST tokens
          {maxStake && ` | Maximum stake: ${maxStake} TEST tokens`}
        </div>
      </div>
      
      {error && (
        <div className="mb-4 p-3 bg-red-900 border border-red-700 rounded-lg text-red-200">
          {error}
        </div>
      )}
      
      <div className="flex space-x-4">
        <button
          onClick={onCancel}
          className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleStake}
          disabled={isLoading || !stakeAmount}
          className="flex-1 bg-green-700 hover:bg-green-600 disabled:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
        >
          Stake Tokens
        </button>
      </div>
    </div>
  );
};

export default StakeTokens;