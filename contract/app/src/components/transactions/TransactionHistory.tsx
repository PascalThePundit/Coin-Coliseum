import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';

interface Transaction {
  id: string;
  gameType: string;
  stake: number;
  timestamp: number;
  result: 'win' | 'loss' | 'draw';
  opponent: string;
  txHash: string;
}

const TransactionHistory: React.FC = () => {
  const { publicKey } = useWallet();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data - in a real implementation, this would fetch from the blockchain
  useEffect(() => {
    if (!publicKey) return;

    const fetchTransactions = async () => {
      try {
        setLoading(true);
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock transaction data
        const mockTransactions: Transaction[] = [
          {
            id: 'tx-1',
            gameType: 'luck_arena',
            stake: 0.5,
            timestamp: Date.now() - 86400000, // 1 day ago
            result: 'win',
            opponent: 'Opponent123',
            txHash: '5D8XxY9Z1P2QwR4T...'
          },
          {
            id: 'tx-2',
            gameType: 'rock_paper_scissors',
            stake: 0.25,
            timestamp: Date.now() - 172800000, // 2 days ago
            result: 'loss',
            opponent: 'Player456',
            txHash: '8F3A7B2C9D1E5F6G...'
          },
          {
            id: 'tx-3',
            gameType: 'snake',
            stake: 1.0,
            timestamp: Date.now() - 259200000, // 3 days ago
            result: 'win',
            opponent: 'Gamer789',
            txHash: '2H5J9K3L7M4N8P1Q...'
          },
          {
            id: 'tx-4',
            gameType: 'fruit_slice',
            stake: 0.1,
            timestamp: Date.now() - 345600000, // 4 days ago
            result: 'draw',
            opponent: 'Challenger101',
            txHash: '4R6T8Y2U5I9O3P7A...'
          }
        ];
        
        setTransactions(mockTransactions);
      } catch (error) {
        console.error('Error fetching transactions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [publicKey]);

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getGameIcon = (gameType: string) => {
    switch (gameType) {
      case 'luck_arena': return '🎲';
      case 'rock_paper_scissors': return '✊';
      case 'grab_and_go': return '🎯';
      case 'snake': return '🐍';
      case 'fruit_slice': return '🔪';
      default: return '🎮';
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'win': return 'text-green-400';
      case 'loss': return 'text-red-400';
      case 'draw': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getResultText = (result: string) => {
    switch (result) {
      case 'win': return 'Win';
      case 'loss': return 'Loss';
      case 'draw': return 'Draw';
      default: return 'Unknown';
    }
  };

  if (!publicKey) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">Transaction History</h2>
        <p className="text-gray-400">Please connect your wallet to view transaction history.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h2 className="text-2xl font-bold text-white mb-4">Transaction History</h2>
      
      {loading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
          <span className="ml-3 text-gray-400">Loading transactions...</span>
        </div>
      ) : transactions.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No transactions found. Play a game to see your history here!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Game</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Stake</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Result</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Opponent</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Tx Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-750">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-xl mr-2">{getGameIcon(tx.gameType)}</span>
                      <span className="text-white capitalize">
                        {tx.gameType.replace('_', ' ')}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-yellow-400 font-medium">
                    {tx.stake.toFixed(2)} TEST
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`font-medium ${getResultColor(tx.result)}`}>
                      {getResultText(tx.result)}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-gray-300">
                    {tx.opponent}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-gray-400 text-sm">
                    {formatTimestamp(tx.timestamp)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-blue-400 text-sm font-mono">
                    {tx.txHash}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;