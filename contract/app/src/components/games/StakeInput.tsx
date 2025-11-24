import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Connection, PublicKey } from '@solana/web3.js';

interface StakeInputProps {
  gameId: string;
  gameTitle: string;
  gameIcon: string;
  minStake: number;
  maxStake: number;
  onConfirm: (stake: number) => void;
  onCancel: () => void;
}

const StakeInput: React.FC<StakeInputProps> = ({ 
  gameId,
  gameTitle,
  gameIcon,
  minStake, 
  maxStake, 
  onConfirm,
  onCancel
}) => {
  const { connected, publicKey } = useWallet();
  const [stakeAmount, setStakeAmount] = useState(minStake);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Game information mapping
  const gameData: { [key: string]: { title: string; icon: string; color: string } } = {
    luck: {
      title: 'Luck Arena',
      icon: '🎲',
      color: 'from-purple-600 to-indigo-800'
    },
    rps: {
      title: 'Rock Paper Scissors',
      icon: '✊',
      color: 'from-red-600 to-orange-600'
    },
    grab: {
      title: 'Grab & Go',
      icon: '🎯',
      color: 'from-yellow-600 to-amber-800'
    },
    snake: {
      title: 'Sol-eating Snake',
      icon: '🐍',
      color: 'from-green-600 to-emerald-800'
    },
    fruit: {
      title: 'Fruit Slice',
      icon: '🔪',
      color: 'from-pink-600 to-rose-800'
    }
  };

  const gameInfo = gameData[gameId] || gameData.luck;

  // Fetch wallet balance
  useEffect(() => {
    const fetchBalance = async () => {
      if (connected && publicKey) {
        try {
          const connection = new Connection(process.env.REACT_APP_SOLANA_RPC_URL || 'https://api.devnet.solana.com');
          const balance = await connection.getBalance(publicKey);
          setBalance(balance / 1e9); // Convert lamports to SOL
        } catch (err) {
          console.error('Error fetching balance:', err);
        }
      }
    };

    fetchBalance();
  }, [connected, publicKey]);

  // Validate stake amount
  useEffect(() => {
    if (stakeAmount < minStake) {
      setError(`Minimum stake is ${minStake} TEST`);
    } else if (stakeAmount > maxStake) {
      setError(`Maximum stake is ${maxStake} TEST`);
    } else if (stakeAmount > balance) {
      setError('Insufficient balance');
    } else {
      setError('');
    }
  }, [stakeAmount, minStake, maxStake, balance]);

  const handleConfirm = () => {
    if (stakeAmount >= minStake && stakeAmount <= maxStake && stakeAmount <= balance) {
      onConfirm(stakeAmount);
    }
  };

  const presetAmounts = [minStake, 0.25, 0.5, 1.0].filter(amount => amount >= minStake && amount <= maxStake);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${gameInfo.color} p-4`}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-gray-900 bg-opacity-90 rounded-lg p-4 mb-6 border border-gray-700">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <span className="text-4xl mr-3">{gameIcon}</span>
              <h1 className="text-3xl font-bold text-yellow-400">{gameTitle}</h1>
            </div>
            <button 
              onClick={onCancel}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Back
            </button>
          </div>
        </div>

        {!connected ? (
          // Wallet connection prompt
          <div className="bg-gray-900 bg-opacity-90 rounded-lg p-8 border border-gray-700 text-center">
            <div className="text-5xl mb-4">{gameInfo.icon}</div>
            <h2 className="text-3xl font-bold text-white mb-4">Connect Wallet to Play</h2>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              Connect your wallet to enter stake amount and start playing {gameTitle}.
            </p>
            <WalletMultiButton 
              className="!bg-green-700 !text-white hover:!bg-green-600 !rounded-lg !px-8 !py-4 !text-xl !font-bold" 
            />
          </div>
        ) : (
          // Stake input form
          <div className="bg-gray-900 bg-opacity-90 rounded-lg p-6 border border-gray-700">
            <h2 className="text-2xl font-bold text-white mb-6">Enter Stake Amount</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Stake input section */}
              <div>
                <div className="mb-6">
                  <label className="block text-gray-300 font-medium mb-2">
                    Wallet Balance
                  </label>
                  <div className="bg-gray-800 rounded-lg p-4 border border-gray-600">
                    <p className="text-2xl font-bold text-green-400">{balance.toFixed(4)} TEST</p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <label className="block text-gray-300 font-medium mb-2">
                    Stake Amount (TEST)
                  </label>
                  <input
                    type="number"
                    value={stakeAmount}
                    onChange={(e) => setStakeAmount(parseFloat(e.target.value) || minStake)}
                    min={minStake}
                    max={maxStake}
                    step="0.01"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500 text-xl"
                  />
                  <p className="text-gray-400 text-sm mt-2">
                    Min: {minStake} TEST | Max: {maxStake} TEST
                  </p>
                  {error && (
                    <p className="text-red-400 text-sm mt-2">{error}</p>
                  )}
                </div>
                
                <div className="mb-6">
                  <label className="block text-gray-300 font-medium mb-3">
                    Quick Stake Amounts
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {presetAmounts.map(amount => (
                      <button
                        key={amount}
                        onClick={() => setStakeAmount(amount)}
                        className={`py-3 rounded-lg font-bold transition-all ${
                          stakeAmount === amount
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {amount} SOL
                      </button>
                    ))}
                  </div>
                </div>
                
                <button
                  onClick={handleConfirm}
                  disabled={!!error || loading}
                  className={`w-full font-bold py-4 px-6 rounded-lg text-xl transition-colors ${
                    error || loading
                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      : 'bg-green-700 hover:bg-green-600 text-white'
                  }`}
                >
                  {loading ? 'Processing...' : 'CONFIRM STAKE'}
                </button>
              </div>
              
              {/* Game info section */}
              <div>
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                  <h3 className="text-xl font-bold text-white mb-4">Game Information</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-gray-400">Minimum Stake</p>
                      <p className="text-lg font-bold text-white">{minStake} TEST</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Maximum Stake</p>
                      <p className="text-lg font-bold text-white">{maxStake} TEST</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Matchmaking Tolerance</p>
                      <p className="text-lg font-bold text-white">±0.1 SOL</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Payout</p>
                      <p className="text-lg font-bold text-white">Winner takes {(stakeAmount * 2).toFixed(2)} TEST</p>
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-gray-700">
                    <h4 className="text-lg font-bold text-white mb-2">How Matchmaking Works</h4>
                    <ul className="list-disc pl-5 space-y-2 text-gray-300 text-sm">
                      <li>We'll search for an opponent with the same stake amount</li>
                      <li>If no exact match, we'll look within ±0.1 SOL tolerance</li>
                      <li>If no match is found, you'll be queued until one arrives</li>
                      <li>Both players must confirm before the game begins</li>
                      <li>Stakes are securely escrowed until game completion</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StakeInput;