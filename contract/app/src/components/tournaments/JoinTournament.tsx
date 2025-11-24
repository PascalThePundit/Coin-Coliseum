import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { useMatchmaking } from '../../utils/anchor';
import { motion } from 'framer-motion';

interface Tournament {
  id: string;
  name: string;
  gameType: string;
  entryFee: number;
  currentPlayers: number;
  maxPlayers: number;
  startTime: number;
  status: 'waiting' | 'active' | 'completed';
  prizePool: number;
  host: string;
}

const JoinTournament: React.FC = () => {
  const navigate = useNavigate();
  const { publicKey } = useWallet();
  const { matches } = useMatchmaking();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Mock tournament data
  useEffect(() => {
    // In a real implementation, this would come from the blockchain or API
    const mockTournaments: Tournament[] = [
      {
        id: '1',
        name: 'Weekend Warriors',
        gameType: 'luck_arena',
        entryFee: 0.25,
        currentPlayers: 6,
        maxPlayers: 8,
        startTime: Date.now() + 3600000, // 1 hour from now
        status: 'waiting',
        prizePool: 2.0,
        host: 'GLAD1ATOR...'
      },
      {
        id: '2',
        name: 'Snake Masters',
        gameType: 'snake',
        entryFee: 0.5,
        currentPlayers: 2,
        maxPlayers: 4,
        startTime: Date.now() + 7200000, // 2 hours from now
        status: 'waiting',
        prizePool: 2.0,
        host: 'SERPENT123...'
      },
      {
        id: '3',
        name: 'Fruit Slashers',
        gameType: 'fruit_slice',
        entryFee: 0.1,
        currentPlayers: 8,
        maxPlayers: 8,
        startTime: Date.now() - 1800000, // 30 minutes ago
        status: 'active',
        prizePool: 0.8,
        host: 'SLICER456...'
      },
      {
        id: '4',
        name: 'RPS Champions',
        gameType: 'rock_paper_scissors',
        entryFee: 1.0,
        currentPlayers: 16,
        maxPlayers: 16,
        startTime: Date.now() - 86400000, // 1 day ago
        status: 'completed',
        prizePool: 16.0,
        host: 'CHAMP789...'
      },
      {
        id: '5',
        name: 'Grab & Go Sprint',
        gameType: 'grab_and_go',
        entryFee: 0.05,
        currentPlayers: 3,
        maxPlayers: 8,
        startTime: Date.now() + 1800000, // 30 minutes from now
        status: 'waiting',
        prizePool: 0.4,
        host: 'SPRINTER101...'
      }
    ];
    
    setTournaments(mockTournaments);
    setLoading(false);
  }, []);

  // Filter tournaments based on status and search term
  const filteredTournaments = tournaments.filter(tournament => {
    const matchesFilter = filter === 'all' || tournament.status === filter;
    const matchesSearch = tournament.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tournament.host.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Map game types to display names and icons
  const gameTypeInfo = (gameType: string) => {
    switch (gameType) {
      case 'luck_arena': return { name: 'Luck Arena', icon: '🎲' };
      case 'rock_paper_scissors': return { name: 'RPS', icon: '✊' };
      case 'grab_and_go': return { name: 'Grab & Go', icon: '🎯' };
      case 'snake': return { name: 'Snake', icon: '🐍' };
      case 'fruit_slice': return { name: 'Fruit Slice', icon: '🔪' };
      default: return { name: gameType, icon: '🎮' };
    }
  };

  // Format time
  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = timestamp - now;
    
    if (diff > 0) {
      const hours = Math.floor(diff / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      
      if (hours > 0) {
        return `Starts in ${hours}h ${minutes}m`;
      } else {
        return `Starts in ${minutes}m`;
      }
    } else {
      const pastDiff = Math.abs(diff);
      const minutes = Math.floor(pastDiff / 60000);
      return `${minutes}m ago`;
    }
  };

  // Handle join tournament
  const handleJoinTournament = (tournamentId: string) => {
    if (!publicKey) {
      alert('Please connect your wallet first');
      return;
    }
    
    // In a real implementation, you would:
    // 1. Check if user has enough TEST tokens
    // 2. Call smart contract to join tournament
    // 3. Redirect to tournament details page
    
    navigate(`/tournaments/${tournamentId}`);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-green-700">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <h1 className="text-3xl font-bold text-purple-400">🌍 Join Tournaments</h1>
            <button 
              onClick={() => navigate('/home')}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-gray-700">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-grow min-w-[200px]">
              <input
                type="text"
                placeholder="Search tournaments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {['all', 'waiting', 'active', 'completed'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-4 py-2 rounded-lg capitalize ${
                    filter === status
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tournament List */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
          </div>
        ) : filteredTournaments.length === 0 ? (
          <div className="bg-gray-800 rounded-lg p-12 text-center border border-gray-700">
            <div className="text-5xl mb-4">🎭</div>
            <h3 className="text-2xl font-bold text-white mb-2">No Tournaments Found</h3>
            <p className="text-gray-400 mb-6">
              {searchTerm 
                ? 'Try adjusting your search terms' 
                : filter === 'all' 
                  ? 'Be the first to create a tournament!'
                  : `No ${filter} tournaments available at the moment`}
            </p>
            <button 
              onClick={() => navigate('/tournaments/host')}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              Host a Tournament
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTournaments.map((tournament, index) => {
              const gameInfo = gameTypeInfo(tournament.gameType);
              const isFull = tournament.currentPlayers >= tournament.maxPlayers;
              const canJoin = tournament.status === 'waiting' && !isFull && publicKey;
              
              return (
                <motion.div
                  key={tournament.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-gray-800 rounded-lg p-5 border transition-all ${
                    tournament.status === 'active'
                      ? 'border-green-500 shadow-lg shadow-green-500/20'
                      : tournament.status === 'completed'
                      ? 'border-gray-600'
                      : 'border-gray-700 hover:border-purple-500'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">{gameInfo.icon}</span>
                      <div>
                        <h3 className="text-xl font-bold text-white truncate max-w-[150px]">
                          {tournament.name}
                        </h3>
                        <p className="text-gray-400 text-sm">{gameInfo.name}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      tournament.status === 'waiting' ? 'bg-yellow-900 text-yellow-300' :
                      tournament.status === 'active' ? 'bg-green-900 text-green-300' :
                      'bg-gray-700 text-gray-300'
                    }`}>
                      {tournament.status}
                    </span>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Entry Fee:</span>
                      <span className="font-bold text-yellow-400">{tournament.entryFee} TEST</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Prize Pool:</span>
                      <span className="font-bold text-green-400">{tournament.prizePool} TEST</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Players:</span>
                      <span className="font-bold">
                        {tournament.currentPlayers}/{tournament.maxPlayers}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Host:</span>
                      <span className="font-mono text-sm">{tournament.host}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Starts:</span>
                      <span className={
                        tournament.status === 'active' 
                          ? 'text-green-400 font-bold' 
                          : 'text-gray-300'
                      }>
                        {tournament.status === 'completed' 
                          ? 'Completed' 
                          : formatTime(tournament.startTime)}
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleJoinTournament(tournament.id)}
                    disabled={!canJoin}
                    className={`w-full py-3 rounded-lg font-bold transition-all ${
                      canJoin
                        ? 'bg-purple-600 hover:bg-purple-500 text-white'
                        : isFull
                        ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                        : tournament.status === 'active'
                        ? 'bg-green-700 text-white cursor-not-allowed'
                        : tournament.status === 'completed'
                        ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {tournament.status === 'waiting' 
                      ? (isFull ? 'Tournament Full' : 'Join Tournament')
                      : tournament.status === 'active'
                      ? 'Currently Active'
                      : 'Completed'}
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Tournament Info */}
        <div className="mt-8 bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-xl font-bold text-white mb-4">How Tournaments Work</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="text-3xl mb-2">1️⃣</div>
              <h4 className="font-bold text-purple-400 mb-2">Join</h4>
              <p className="text-gray-300 text-sm">
                Pay entry fee to join a tournament. Fee is locked until completion.
              </p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="text-3xl mb-2">2️⃣</div>
              <h4 className="font-bold text-purple-400 mb-2">Play</h4>
              <p className="text-gray-300 text-sm">
                Compete in matches against other tournament participants.
              </p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="text-3xl mb-2">3️⃣</div>
              <h4 className="font-bold text-purple-400 mb-2">Win</h4>
              <p className="text-gray-300 text-sm">
                Climb the leaderboard and win a share of the prize pool.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JoinTournament;