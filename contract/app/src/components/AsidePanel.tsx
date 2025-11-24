import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import CreateTournamentModal from './tournaments/CreateTournamentModal';
import JoinTournamentModal from './tournaments/JoinTournamentModal';

interface RecentWin {
  id: string;
  username: string;
  game: string;
  stake: number;
  outcome: string;
  time: string;
}

const AsidePanel: React.FC = () => {
  const navigate = useNavigate();
  const [recentWins, setRecentWins] = useState<RecentWin[]>([]);
  const [stats, setStats] = useState({
    totalBattles: 247,
    solWagered: 1234,
    activePlayers: 89,
    liveNow: 5
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);

  // Mock recent wins data
  useEffect(() => {
    // In a real implementation, this would come from the blockchain or API
    const mockWins: RecentWin[] = [
      { id: '1', username: 'Ares4927', game: 'Luck Arena', stake: 0.5, outcome: 'Won 0.95 TEST', time: '2 min ago' },
      { id: '2', username: 'Zeus1834', game: 'Snake', stake: 0.25, outcome: 'Won 0.47 TEST', time: '5 min ago' },
      { id: '3', username: 'Hera7391', game: 'RPS', stake: 1.0, outcome: 'Won 1.9 TEST', time: '8 min ago' },
      { id: '4', username: 'Apollo2847', game: 'Fruit Slice', stake: 0.1, outcome: 'Won 0.19 TEST', time: '12 min ago' },
      { id: '5', username: 'Artemis9103', game: 'Grab & Go', stake: 0.3, outcome: 'Won 0.57 TEST', time: '15 min ago' },
      { id: '6', username: 'Poseidon5729', game: 'Luck Arena', stake: 0.75, outcome: 'Won 1.42 TEST', time: '18 min ago' },
      { id: '7', username: 'Athena3847', game: 'Snake', stake: 0.2, outcome: 'Won 0.38 TEST', time: '22 min ago' },
    ];
    
    setRecentWins(mockWins);
  }, []);

  const handleCreateTournament = (data: {
    stake: number;
    competitors: number;
    participate: boolean;
  }) => {
    console.log('Creating tournament:', data);
    // In a real implementation, this would call the tournament creation function
    setShowCreateModal(false);
    // Show success notification
    // Redirect to tournament details page
    navigate('/tournaments/new-tournament-id');
  };

  const handleJoinTournament = (data: {
    code: string;
    stake: number;
  }) => {
    console.log('Joining tournament:', data);
    // In a real implementation, this would call the tournament join function
    setShowJoinModal(false);
    // Show success notification
    // Redirect to tournament details page
    navigate('/tournaments/joined-tournament-id');
  };

  return (
    <div className="space-y-6">
      {/* Scrolling Recent Wins Ticker */}
      <div className="bg-gray-900 bg-opacity-80 rounded-xl p-5 border border-green-800">
        <h2 className="text-2xl font-bold text-yellow-400 mb-4 flex items-center">
          <span>🏆 Recent Wins</span>
        </h2>
        
        <div className="relative h-40 overflow-hidden">
          <div className="absolute inset-0">
            {recentWins.map((win, index) => (
              <motion.div
                key={`${win.id}-${index}`}
                initial={{ y: '100%' }}
                animate={{ y: ['-100%', '100%'] }}
                transition={{ 
                  duration: 20, 
                  repeat: Infinity,
                  ease: "linear"
                }}
                className="bg-gray-800 rounded-lg p-3 border border-gray-700 mb-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-white truncate max-w-[120px]">{win.username}</h3>
                    <p className="text-gray-400 text-sm">{win.game}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-green-400 font-bold">{win.outcome}</p>
                    <p className="text-gray-500 text-xs">{win.time}</p>
                  </div>
                </div>
                <div className="mt-2 flex items-center">
                  <span className="text-yellow-400 text-sm font-medium">{win.stake} TEST</span>
                  <span className="mx-2 text-gray-600">•</span>
                  <span className="text-green-400 text-xs">WON</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Tournaments Section */}
      <div className="bg-gray-900 bg-opacity-80 rounded-xl p-5 border border-green-800">
        <h2 className="text-2xl font-bold text-yellow-400 mb-4 flex items-center">
          <span>🏆 Tournaments</span>
        </h2>
        
        <div className="space-y-4">
          <button 
            onClick={() => setShowCreateModal(true)}
            className="w-full bg-gradient-to-r from-green-700 to-green-900 rounded-lg p-4 hover:from-green-600 hover:to-green-800 transition-all cursor-pointer hover:shadow-lg hover:shadow-green-500/30"
          >
            <div className="flex items-center">
              <div className="mr-3 text-2xl">👑</div>
              <div>
                <h3 className="font-bold text-white">Create Tournament</h3>
                <p className="text-green-200 text-sm">Host your own competition</p>
              </div>
            </div>
          </button>
          
          <button 
            onClick={() => setShowJoinModal(true)}
            className="w-full bg-gradient-to-r from-purple-700 to-purple-900 rounded-lg p-4 hover:from-purple-600 hover:to-purple-800 transition-all cursor-pointer hover:shadow-lg hover:shadow-purple-500/30"
          >
            <div className="flex items-center">
              <div className="mr-3 text-2xl">#️⃣</div>
              <div>
                <h3 className="font-bold text-white">Join with Code</h3>
                <p className="text-purple-200 text-sm">Enter tournament code</p>
              </div>
            </div>
          </button>
        </div>
        
        {/* Active & Public Tournaments */}
        <div className="mt-6">
          <h3 className="text-lg font-bold text-white mb-3">Active Tournaments</h3>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-green-700 scrollbar-track-gray-800">
            {/* Mock tournament data */}
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-700 hover:border-green-500 transition-all cursor-pointer hover:shadow-lg hover:shadow-green-500/20">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-white">Weekend Warriors</h4>
                  <p className="text-gray-400 text-sm">🎲 Luck Arena</p>
                </div>
                <div className="text-right">
                  <p className="text-green-400 font-bold">0.8 TEST</p>
                  <p className="text-gray-400 text-xs">6/8 players</p>
                </div>
              </div>
              <div className="mt-2 flex justify-between items-center">
                <span className="text-xs bg-yellow-900 text-yellow-300 px-2 py-1 rounded">TOUR123</span>
                <button 
                  onClick={() => navigate('/tournaments/1')}
                  className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded"
                >
                  Spectate
                </button>
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-700 hover:border-green-500 transition-all cursor-pointer hover:shadow-lg hover:shadow-green-500/20">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-white">Snake Masters</h4>
                  <p className="text-gray-400 text-sm">🐍 Snake</p>
                </div>
                <div className="text-right">
                  <p className="text-green-400 font-bold">2.0 TEST</p>
                  <p className="text-gray-400 text-xs">2/4 players</p>
                </div>
              </div>
              <div className="mt-2 flex justify-between items-center">
                <span className="text-xs bg-yellow-900 text-yellow-300 px-2 py-1 rounded">SNAKE456</span>
                <button 
                  onClick={() => navigate('/tournaments/2')}
                  className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded"
                >
                  Spectate
                </button>
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-700 hover:border-green-500 transition-all cursor-pointer hover:shadow-lg hover:shadow-green-500/20">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-white">Fruit Slasher</h4>
                  <p className="text-gray-400 text-sm">🔪 Fruit Slice</p>
                </div>
                <div className="text-right">
                  <p className="text-green-400 font-bold">0.4 TEST</p>
                  <p className="text-gray-400 text-xs">3/8 players</p>
                </div>
              </div>
              <div className="mt-2 flex justify-between items-center">
                <span className="text-xs bg-yellow-900 text-yellow-300 px-2 py-1 rounded">FRUIT789</span>
                <button 
                  onClick={() => navigate('/tournaments/3')}
                  className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded"
                >
                  Spectate
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-gray-900 bg-opacity-80 rounded-xl p-5 border border-green-800">
        <h2 className="text-2xl font-bold text-yellow-400 mb-4 flex items-center">
          <span>📊 Arena Stats</span>
        </h2>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-green-400">{stats.totalBattles}</p>
            <p className="text-gray-400 text-sm">Total Battles</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-yellow-400">{stats.solWagered}</p>
            <p className="text-gray-400 text-sm">TEST Wagered</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-purple-400">{stats.activePlayers}</p>
            <p className="text-gray-400 text-sm">Active Players</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-red-400">{stats.liveNow}</p>
            <p className="text-gray-400 text-sm">Live Now</p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateTournamentModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateTournament}
      />
      
      <JoinTournamentModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onJoin={handleJoinTournament}
      />
    </div>
  );
};

export default AsidePanel;