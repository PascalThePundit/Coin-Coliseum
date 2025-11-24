import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';

interface Player {
  id: string;
  name: string;
  wallet: string;
  avatar: string;
  status: 'joined' | 'ready' | 'playing' | 'eliminated';
  wins: number;
  losses: number;
}

const TournamentLobby: React.FC = () => {
  const { tournamentId } = useParams();
  const navigate = useNavigate();
  const { publicKey } = useWallet();
  const [players, setPlayers] = useState<Player[]>([]);
  const [tournamentName, setTournamentName] = useState('Weekend Warriors');
  const [gameType, setGameType] = useState('luck_arena');
  const [entryFee, setEntryFee] = useState(0.25);
  const [prizePool, setPrizePool] = useState(2.0);
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [userReady, setUserReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Mock player data
  useEffect(() => {
    // In a real implementation, this would come from the blockchain or API
    const mockPlayers: Player[] = [
      {
        id: '1',
        name: 'Ares4927',
        wallet: 'ARES4927...',
        avatar: '🥷',
        status: 'ready',
        wins: 3,
        losses: 1
      },
      {
        id: '2',
        name: 'Zeus1834',
        wallet: 'ZEUS1834...',
        avatar: '⚡',
        status: 'joined',
        wins: 0,
        losses: 0
      },
      {
        id: '3',
        name: 'Hera7391',
        wallet: 'HERA7391...',
        avatar: '👸',
        status: 'ready',
        wins: 2,
        losses: 0
      },
      {
        id: '4',
        name: 'Apollo2847',
        wallet: 'APOL2847...',
        avatar: '☀️',
        status: 'joined',
        wins: 0,
        losses: 0
      },
      {
        id: '5',
        name: 'Artemis9103',
        wallet: 'ARTE9103...',
        avatar: '🏹',
        status: 'ready',
        wins: 1,
        losses: 0
      },
      {
        id: '6',
        name: 'Poseidon5729',
        wallet: 'POSE5729...',
        avatar: '🌊',
        status: 'joined',
        wins: 0,
        losses: 0
      }
    ];
    
    setPlayers(mockPlayers);
    setStartTime(new Date(Date.now() + 3600000)); // 1 hour from now
    setIsLoading(false);
    
    // Check if current user is host
    if (publicKey) {
      setIsHost(publicKey.toBase58().startsWith('HOST'));
    }
  }, [publicKey]);

  // Timer effect
  useEffect(() => {
    if (!startTime) return;
    
    const timer = setInterval(() => {
      const now = Date.now();
      const diff = startTime.getTime() - now;
      
      if (diff <= 0) {
        setTimeLeft(0);
        clearInterval(timer);
      } else {
        setTimeLeft(diff);
      }
    }, 1000);
    
    return () => clearInterval(timer);
  }, [startTime]);

  // Format time
  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  // Handle ready toggle
  const handleToggleReady = () => {
    setUserReady(!userReady);
    
    // In a real implementation, you would update the player status on the blockchain
    setPlayers(prev => prev.map(player => 
      player.id === '2' ? { ...player, status: userReady ? 'joined' : 'ready' } : player
    ));
  };

  // Handle start tournament (host only)
  const handleStartTournament = () => {
    if (!isHost) return;
    
    // In a real implementation, you would call the smart contract to start the tournament
    alert('Tournament started! Players will be redirected to their matches.');
  };

  // Handle leave tournament
  const handleLeaveTournament = () => {
    if (window.confirm('Are you sure you want to leave the tournament?')) {
      // In a real implementation, you would call the smart contract to leave
      navigate('/tournaments/join');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-xl text-gray-300">Loading tournament lobby...</p>
        </div>
      </div>
    );
  }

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

  const gameInfo = gameTypeInfo(gameType);

  // Count ready players
  const readyPlayers = players.filter(p => p.status === 'ready').length;
  const allReady = readyPlayers === players.length && players.length >= 2;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-purple-700">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center">
              <span className="text-3xl mr-3">{gameInfo.icon}</span>
              <div>
                <h1 className="text-3xl font-bold text-purple-400">{tournamentName}</h1>
                <p className="text-gray-400">Tournament Lobby</p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/tournaments/join')}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Back to Tournaments
            </button>
          </div>
        </div>

        {/* Tournament Info */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="md:col-span-3 bg-gray-800 rounded-lg p-5 border border-gray-700">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-700 rounded-lg p-3 text-center">
                <p className="text-gray-400 text-sm">Entry Fee</p>
                <p className="text-xl font-bold text-yellow-400">{entryFee} TEST</p>
              </div>
              <div className="bg-gray-700 rounded-lg p-3 text-center">
                <p className="text-gray-400 text-sm">Prize Pool</p>
                <p className="text-xl font-bold text-green-400">{prizePool} TEST</p>
              </div>
              <div className="bg-gray-700 rounded-lg p-3 text-center">
                <p className="text-gray-400 text-sm">Players</p>
                <p className="text-xl font-bold text-blue-400">
                  {players.length}/{maxPlayers}
                </p>
              </div>
              <div className="bg-gray-700 rounded-lg p-3 text-center">
                <p className="text-gray-400 text-sm">Starts In</p>
                <p className="text-xl font-bold text-purple-400">
                  {timeLeft !== null ? formatTime(timeLeft) : '--:--'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-5 border border-gray-700">
            <h3 className="text-lg font-bold text-white mb-3">Tournament Status</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Ready:</span>
                <span className="font-bold text-green-400">
                  {readyPlayers}/{players.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Waiting:</span>
                <span className="font-bold text-yellow-400">
                  {players.length - readyPlayers}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Minimum:</span>
                <span className="font-bold text-blue-400">2</span>
              </div>
            </div>
          </div>
        </div>

        {/* Players Grid */}
        <div className="bg-gray-800 rounded-lg p-5 border border-gray-700 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">Players ({players.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {players.map((player, index) => (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-gray-700 rounded-lg p-4 border-2 transition-all ${
                  player.status === 'ready'
                    ? 'border-green-500'
                    : player.status === 'eliminated'
                    ? 'border-red-500 opacity-70'
                    : 'border-gray-600'
                }`}
              >
                <div className="flex items-center mb-3">
                  <div className="text-3xl mr-3">{player.avatar}</div>
                  <div className="flex-grow">
                    <h3 className="font-bold text-white truncate">{player.name}</h3>
                    <p className="text-gray-400 text-sm truncate">{player.wallet}</p>
                  </div>
                </div>
                
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Record:</span>
                  <span className="font-bold">
                    <span className="text-green-400">{player.wins}</span>-
                    <span className="text-red-400">{player.losses}</span>
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    player.status === 'ready'
                      ? 'bg-green-900 text-green-300'
                      : player.status === 'eliminated'
                      ? 'bg-red-900 text-red-300'
                      : 'bg-gray-600 text-gray-300'
                  }`}>
                    {player.status}
                  </span>
                  {player.id === '1' && (
                    <span className="px-2 py-1 bg-purple-900 text-purple-300 text-xs rounded-full">
                      HOST
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
            
            {/* Empty slots */}
            {Array.from({ length: maxPlayers - players.length }).map((_, index) => (
              <div 
                key={`empty-${index}`} 
                className="bg-gray-700 bg-opacity-50 rounded-lg p-4 border-2 border-dashed border-gray-600 flex items-center justify-center"
              >
                <div className="text-center text-gray-500">
                  <div className="text-2xl mb-1">👤</div>
                  <p className="text-sm">Waiting for player</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-gray-800 rounded-lg p-5 border border-gray-700">
          <div className="flex flex-wrap gap-4 justify-between items-center">
            <div className="flex flex-wrap gap-3">
              {isHost ? (
                <button
                  onClick={handleStartTournament}
                  disabled={!allReady}
                  className={`py-3 px-6 rounded-lg font-bold transition-all ${
                    allReady
                      ? 'bg-green-600 hover:bg-green-500 text-white'
                      : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  START TOURNAMENT
                </button>
              ) : (
                <button
                  onClick={handleToggleReady}
                  className={`py-3 px-6 rounded-lg font-bold transition-all ${
                    userReady
                      ? 'bg-yellow-600 hover:bg-yellow-500 text-black'
                      : 'bg-green-600 hover:bg-green-500 text-white'
                  }`}
                >
                  {userReady ? 'CANCEL READY' : 'READY UP'}
                </button>
              )}
              
              <button
                onClick={handleLeaveTournament}
                className="py-3 px-6 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-all"
              >
                LEAVE TOURNAMENT
              </button>
            </div>
            
            <div className="text-gray-400 text-sm">
              {isHost
                ? `${readyPlayers}/${players.length} players ready`
                : userReady
                ? 'You are ready! Waiting for tournament to start...'
                : 'Mark yourself as ready to begin the tournament'}
            </div>
          </div>
        </div>

        {/* Tournament Rules */}
        <div className="mt-6 bg-gray-800 rounded-lg p-5 border border-gray-700">
          <h3 className="text-xl font-bold text-white mb-3">Tournament Rules</h3>
          <ul className="list-disc pl-5 space-y-2 text-gray-300">
            <li>Tournament starts when all players are ready or minimum players joined</li>
            <li>Single elimination bracket - losers are eliminated from the tournament</li>
            <li>Each match is played with the selected game type ({gameInfo.name})</li>
            <li>Entry fees are pooled to create the prize fund</li>
            <li>Prizes distributed: 1st place (50%), 2nd place (30%), 3rd place (20%)</li>
            <li>Host receives 5% fee for organizing the tournament</li>
            <li>All matches are played on-chain with verifiable randomness</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TournamentLobby;