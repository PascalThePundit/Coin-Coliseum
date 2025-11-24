import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useToken } from '../hooks/useToken';
import { useUserRegistration } from '../hooks/useUserRegistration';
import StakeTokens from './StakeTokens';

const TokenTestPage: React.FC = () => {
  const { publicKey, connected } = useWallet();
  const { balance, isLoading, transferTokens, escrowTokens } = useToken();
  const { isRegistered, isRegistering, registrationError, registerUser } = useUserRegistration();
  const [recipient, setRecipient] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferResult, setTransferResult] = useState<string | null>(null);
  const [transferError, setTransferError] = useState<string | null>(null);
  const [escrowAccount, setEscrowAccount] = useState('');
  const [escrowAmount, setEscrowAmount] = useState('');
  const [escrowResult, setEscrowResult] = useState<string | null>(null);
  const [escrowError, setEscrowError] = useState<string | null>(null);

  const handleTransfer = async () => {
    try {
      setTransferError(null);
      const signature = await transferTokens(recipient, parseFloat(transferAmount));
      if (signature) {
        setTransferResult(`Transfer successful! Signature: ${signature}`);
      } else {
        setTransferError('Transfer failed');
      }
    } catch (error) {
      console.error('Transfer error:', error);
      setTransferError(error instanceof Error ? error.message : 'Transfer failed');
    }
  };

  const handleEscrow = async () => {
    try {
      setEscrowError(null);
      const signature = await escrowTokens(parseFloat(escrowAmount), escrowAccount);
      if (signature) {
        setEscrowResult(`Escrow successful! Signature: ${signature}`);
      } else {
        setEscrowError('Escrow failed');
      }
    } catch (error) {
      console.error('Escrow error:', error);
      setEscrowError(error instanceof Error ? error.message : 'Escrow failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">Token Staking Test</h1>
        
        {!connected ? (
          <div className="bg-gray-800 rounded-lg p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
            <p className="text-gray-400 mb-6">Please connect your wallet to test token staking functionality</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Wallet Info */}
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Wallet Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400">Wallet Address</p>
                  <p className="font-mono text-sm break-all">{publicKey?.toBase58()}</p>
                </div>
                <div>
                  <p className="text-gray-400">TEST Token Balance</p>
                  <p className="text-2xl font-bold text-green-400">
                    {isLoading ? 'Loading...' : `${balance || 0} TEST`}
                  </p>
                </div>
              </div>
            </div>

            {/* Registration */}
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">User Registration</h2>
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <p className="text-gray-400">Registration Status</p>
                  <p className={`font-bold ${isRegistered ? 'text-green-400' : 'text-yellow-400'}`}>
                    {isRegistered ? 'Registered' : 'Not Registered'}
                  </p>
                  {registrationError && (
                    <p className="text-red-400 mt-2">{registrationError}</p>
                  )}
                </div>
                {!isRegistered && (
                  <button
                    onClick={registerUser}
                    disabled={isRegistering}
                    className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                  >
                    {isRegistering ? 'Registering...' : 'Register & Get 100 TEST'}
                  </button>
                )}
              </div>
            </div>

            {/* Token Transfer */}
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Transfer TEST Tokens</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-400 mb-2">Recipient Address</label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter recipient address"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-2">Amount (TEST)</label>
                  <input
                    type="number"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter amount"
                    step="0.1"
                  />
                </div>
              </div>
              <button
                onClick={handleTransfer}
                disabled={!recipient || !transferAmount}
                className="bg-green-600 hover:bg-green-500 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              >
                Transfer Tokens
              </button>
              {transferResult && (
                <div className="mt-4 p-3 bg-green-900 border border-green-700 rounded-lg text-green-200">
                  {transferResult}
                </div>
              )}
              {transferError && (
                <div className="mt-4 p-3 bg-red-900 border border-red-700 rounded-lg text-red-200">
                  {transferError}
                </div>
              )}
            </div>

            {/* Token Escrow */}
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Escrow TEST Tokens</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-400 mb-2">Escrow Account Address</label>
                  <input
                    type="text"
                    value={escrowAccount}
                    onChange={(e) => setEscrowAccount(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter escrow account address"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-2">Amount (TEST)</label>
                  <input
                    type="number"
                    value={escrowAmount}
                    onChange={(e) => setEscrowAmount(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter amount"
                    step="0.1"
                  />
                </div>
              </div>
              <button
                onClick={handleEscrow}
                disabled={!escrowAccount || !escrowAmount}
                className="bg-purple-600 hover:bg-purple-500 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              >
                Escrow Tokens
              </button>
              {escrowResult && (
                <div className="mt-4 p-3 bg-purple-900 border border-purple-700 rounded-lg text-purple-200">
                  {escrowResult}
                </div>
              )}
              {escrowError && (
                <div className="mt-4 p-3 bg-red-900 border border-red-700 rounded-lg text-red-200">
                  {escrowError}
                </div>
              )}
            </div>

            {/* Staking Demo */}
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Stake TEST Tokens</h2>
              <StakeTokens 
                onStake={(amount) => alert(`Staked ${amount} TEST tokens!`)}
                onCancel={() => alert('Staking cancelled')}
                minStake={0.1}
                maxStake={1000}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TokenTestPage;