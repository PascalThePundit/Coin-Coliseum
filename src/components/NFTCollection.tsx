import React, { useState, useEffect } from 'react';
import { useAnchor } from '../utils/anchor';
import { motion } from 'framer-motion';
import { nftService, NFTMetadata } from '../services/nftService';

// Rarity color mapping
const rarityColors = {
  common: 'from-gray-600 to-gray-800',
  rare: 'from-blue-600 to-blue-800',
  legendary: 'from-yellow-600 to-yellow-800'
};

// Type color mapping
const typeColors = {
  ares: 'text-green-300',
  slave: 'text-red-300',
  zeus: 'text-yellow-300',
  boogieman: 'text-purple-300'
};

const NFTCollection: React.FC = () => {
  const { program, publicKey } = useAnchor();
  const [nfts, setNfts] = useState<NFTMetadata[]>([]);
  const [filteredNfts, setFilteredNfts] = useState<NFTMetadata[]>([]);
  const [filter, setFilter] = useState<'all' | 'ares' | 'slave' | 'zeus' | 'boogieman'>('all');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    wins: 0,
    losses: 0,
    winStreak: 0,
    lossStreak: 0,
    legendary: 0
  });

  // Fetch NFTs - in a real implementation, this would fetch from the blockchain or backend
  useEffect(() => {
    const fetchNFTs = async () => {
      if (!publicKey) return;
      
      setLoading(true);
      
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // In a real implementation, you would:
        // 1. Query the blockchain for NFTs owned by the user
        // 2. Parse the metadata to determine NFT types
        // 3. Calculate stats based on NFT history
        
        const userNFTs = await nftService.getUserNFTs(publicKey.toBase58());
        const userStats = await nftService.getUserStats(publicKey.toBase58());
        const streaks = nftService.getUserStreaks(publicKey.toBase58());
        
        setNfts(userNFTs);
        setFilteredNfts(userNFTs);
        setStats({
          total: userStats.total,
          wins: userStats.wins,
          losses: userStats.losses,
          winStreak: streaks.winStreak,
          lossStreak: streaks.lossStreak,
          legendary: userStats.legendary
        });
      } catch (error) {
        console.error('Error fetching NFTs:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchNFTs();
  }, [publicKey]);

  // Apply filters
  useEffect(() => {
    if (filter === 'all') {
      setFilteredNfts(nfts);
    } else {
      setFilteredNfts(nfts.filter(nft => nft.type === filter));
    }
  }, [filter, nfts]);

  // Format date
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  if (!publicKey) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-900 to-black text-white flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">🔑</div>
          <h1 className="text-3xl font-bold text-yellow-400 mb-4">Connect Wallet Required</h1>
          <p className="text-gray-300 mb-6">
            Please connect your wallet to view your NFT collection.
          </p>
          <button 
            onClick={() => document.querySelector('wallet-multi-button')?.dispatchEvent(new Event('click'))}
            className="bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
          >
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-black text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gray-900 bg-opacity-90 rounded-xl p-6 border border-green-800 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h1 className="text-4xl font-bold text-yellow-400 mb-2">🏆 My NFT Collection</h1>
              <p className="text-gray-300">
                View all the NFTs you've earned through battles in the arena
              </p>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-800 rounded-lg p-3 text-center border border-gray-700">
                <p className="text-2xl font-bold text-yellow-400">{stats.total}</p>
                <p className="text-gray-400 text-sm">Total NFTs</p>
              </div>
              <div className="bg-gray-800 rounded-lg p-3 text-center border border-green-700">
                <p className="text-2xl font-bold text-green-400">{stats.wins}</p>
                <p className="text-gray-400 text-sm">Wins</p>
              </div>
              <div className="bg-gray-800 rounded-lg p-3 text-center border border-red-700">
                <p className="text-2xl font-bold text-red-400">{stats.losses}</p>
                <p className="text-gray-400 text-sm">Losses</p>
              </div>
              <div className="bg-gray-800 rounded-lg p-3 text-center border border-purple-700">
                <p className="text-2xl font-bold text-purple-400">{stats.legendary}</p>
                <p className="text-gray-400 text-sm">Legendary</p>
              </div>
            </div>
          </div>
          
          {/* Streak Indicators */}
          <div className="mt-6 flex flex-wrap gap-4">
            <div className={`flex items-center px-4 py-2 rounded-lg ${stats.winStreak > 0 ? 'bg-green-900 border border-green-700' : 'bg-gray-800'}`}>
              <span className="text-green-400 font-bold mr-2">🔥</span>
              <div>
                <p className="text-sm text-gray-400">Current Win Streak</p>
                <p className="font-bold text-green-400">{stats.winStreak} games</p>
              </div>
            </div>
            
            <div className={`flex items-center px-4 py-2 rounded-lg ${stats.lossStreak > 0 ? 'bg-red-900 border border-red-700' : 'bg-gray-800'}`}>
              <span className="text-red-400 font-bold mr-2">❄️</span>
              <div>
                <p className="text-sm text-gray-400">Current Loss Streak</p>
                <p className="font-bold text-red-400">{stats.lossStreak} games</p>
              </div>
            </div>
            
            {stats.winStreak >= 15 && (
              <div className="flex items-center px-4 py-2 rounded-lg bg-yellow-900 border border-yellow-700 animate-pulse">
                <span className="text-yellow-400 font-bold mr-2">⚡</span>
                <div>
                  <p className="text-sm text-gray-400">Close to Legendary!</p>
                  <p className="font-bold text-yellow-400">{20 - stats.winStreak} wins to go</p>
                </div>
              </div>
            )}
            {stats.lossStreak >= 15 && (
              <div className="flex items-center px-4 py-2 rounded-lg bg-purple-900 border border-purple-700 animate-pulse">
                <span className="text-purple-400 font-bold mr-2">👻</span>
                <div>
                  <p className="text-sm text-gray-400">Close to Feared!</p>
                  <p className="font-bold text-purple-400">{20 - stats.lossStreak} losses to go</p>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Filters */}
        <div className="bg-gray-900 bg-opacity-90 rounded-xl p-4 border border-green-800 mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-bold transition-all ${
                filter === 'all'
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              All NFTs
            </button>
            <button
              onClick={() => setFilter('ares')}
              className={`px-4 py-2 rounded-lg font-bold transition-all ${
                filter === 'ares'
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-800 text-green-400 hover:bg-gray-700'
              }`}
            >
              ARES Warriors
            </button>
            <button
              onClick={() => setFilter('slave')}
              className={`px-4 py-2 rounded-lg font-bold transition-all ${
                filter === 'slave'
                  ? 'bg-red-700 text-white'
                  : 'bg-gray-800 text-red-400 hover:bg-gray-700'
              }`}
            >
              Slaves
            </button>
            <button
              onClick={() => setFilter('zeus')}
              className={`px-4 py-2 rounded-lg font-bold transition-all ${
                filter === 'zeus'
                  ? 'bg-yellow-700 text-white'
                  : 'bg-gray-800 text-yellow-400 hover:bg-gray-700'
              }`}
            >
              Zeus
            </button>
            <button
              onClick={() => setFilter('boogieman')}
              className={`px-4 py-2 rounded-lg font-bold transition-all ${
                filter === 'boogieman'
                  ? 'bg-purple-700 text-white'
                  : 'bg-gray-800 text-purple-400 hover:bg-gray-700'
              }`}
            >
              Boogieman
            </button>
          </div>
        </div>
        
        {/* NFT Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
          </div>
        ) : filteredNfts.length === 0 ? (
          <div className="bg-gray-900 bg-opacity-90 rounded-xl p-12 text-center border border-gray-700">
            <div className="text-6xl mb-4">📭</div>
            <h2 className="text-2xl font-bold text-gray-300 mb-2">No NFTs Found</h2>
            <p className="text-gray-500 mb-6">
              {filter === 'all' 
                ? "You haven't earned any NFTs yet. Start playing to earn your first NFT!" 
                : `You don't have any ${filter} NFTs yet.`}
            </p>
            <button 
              onClick={() => setFilter('all')}
              className="bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white font-bold py-2 px-6 rounded-lg transition-all"
            >
              View All NFTs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredNfts.map((nft) => (
              <motion.div
                key={nft.id}
                className={`rounded-xl p-6 border-2 ${
                  nft.rarity === 'legendary' 
                    ? 'border-yellow-500 animate-pulse bg-gradient-to-b from-yellow-600 to-yellow-800' 
                    : nft.type === 'ares' || nft.type === 'zeus'
                      ? 'border-green-500 bg-gradient-to-b from-green-600 to-green-800'
                      : 'border-red-500 bg-gradient-to-b from-red-600 to-red-800'
                }`}
                whileHover={{ y: -5, scale: 1.02 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="text-center mb-4">
                  <div className="text-5xl mb-3">{nft.imageUrl}</div>
                  <h3 className={`text-xl font-bold mb-1 ${typeColors[nft.type]}`}>
                    {nft.name}
                  </h3>
                  <p className="text-gray-300 text-sm mb-2">{nft.description}</p>
                  
                  <div className="flex justify-center items-center gap-2 mb-3">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      nft.rarity === 'legendary' 
                        ? 'bg-yellow-900 text-yellow-300' 
                        : nft.rarity === 'rare'
                          ? 'bg-blue-900 text-blue-300'
                          : 'bg-gray-700 text-gray-300'
                    }`}>
                      {nft.rarity.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      nft.type === 'ares' || nft.type === 'zeus'
                        ? 'bg-green-900 text-green-300'
                        : 'bg-red-900 text-red-300'
                    }`}>
                      {nft.type.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      nft.type === 'ares' || nft.type === 'zeus'
                        ? 'bg-green-800 text-green-200'
                        : 'bg-red-800 text-red-200'
                    }`}>
                      {nft.type === 'ares' || nft.type === 'zeus' ? 'WINNER' : 'LOSER'}
                    </span>
                  </div>
                </div>
                
                <div className="text-sm text-gray-300">
                  <div className="flex justify-between mb-1">
                    <span>Minted:</span>
                    <span className="font-medium">{formatDate(nft.createdAt)}</span>
                  </div>
                  
                  {nft.metadata.winStreak && (
                    <div className="flex justify-between mb-1">
                      <span>Win Streak:</span>
                      <span className="font-medium text-green-400">#{nft.metadata.winStreak}</span>
                    </div>
                  )}
                  
                  {nft.metadata.lossStreak && (
                    <div className="flex justify-between">
                      <span>Loss Streak:</span>
                      <span className="font-medium text-red-400">#{nft.metadata.lossStreak}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
        
        {/* Legend */}
        <div className="mt-8 bg-gray-900 bg-opacity-90 rounded-xl p-6 border border-gray-700">
          <h3 className="text-xl font-bold text-yellow-400 mb-4">NFT Collection Legend</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-bold text-green-400 mb-2">🏆 Winner NFTs</h4>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-center">
                  <span className="text-2xl mr-2">🥷</span>
                  <div>
                    <span className="font-bold">ARES Warrior</span> - Earned after each win
                  </div>
                </li>
                <li className="flex items-center">
                  <span className="text-2xl mr-2">⚡</span>
                  <div>
                    <span className="font-bold">ZEUS Almighty</span> - Legendary reward for 20 consecutive wins
                  </div>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-red-400 mb-2">💀 Loser NFTs</h4>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-center">
                  <span className="text-2xl mr-2">🧍</span>
                  <div>
                    <span className="font-bold">Defeated Slave</span> - Awarded after each loss
                  </div>
                </li>
                <li className="flex items-center">
                  <span className="text-2xl mr-2">👻</span>
                  <div>
                    <span className="font-bold">BOOGIEMAN Terror</span> - Feared reward for 20 consecutive losses
                  </div>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-gray-700">
            <h4 className="font-bold text-gray-300 mb-2">How It Works</h4>
            <ul className="space-y-1 text-gray-400 text-sm">
              <li>• After each win, you receive an ARES Warrior NFT</li>
              <li>• After each loss, you receive a Defeated Slave NFT</li>
              <li>• Complete a 20-game winning streak to earn a legendary ZEUS Almighty NFT</li>
              <li>• Complete a 20-game losing streak to earn a feared BOOGIEMAN Terror NFT</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NFTCollection;