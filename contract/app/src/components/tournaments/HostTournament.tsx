import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';

const HostTournament: React.FC = () => {
  const navigate = useNavigate();
  const { publicKey } = useWallet();
  
  const [tournamentName, setTournamentName] = useState('');
  const [gameType, setGameType] = useState('luck_arena');
  const [entryFee, setEntryFee] = useState(0.1);
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [duration, setDuration] = useState(60); // minutes
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  const gameTypes = [
    { value: 'luck_arena', label: 'Luck Arena', icon: '🎲' },
    { value: 'rock_paper_scissors', label: 'Rock Paper Scissors', icon: '✊' },
    { value: 'grab_and_go', label: 'Grab & Go', icon: '🎯' },
    { value: 'snake', label: 'Snake', icon: '🐍' },
    { value: 'fruit_slice', label: 'Fruit Slice', icon: '🔪' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!publicKey) {
      setError('Please connect your wallet first');
      return;
    }
    
    if (!tournamentName.trim()) {
      setError('Please enter a tournament name');
      return;
    }
    
    setIsCreating(true);
    setError('');
    
    try {
      // In a real implementation, you would create a tournament contract
      // For now, we'll simulate this with a timeout
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Navigate to tournament details page
      navigate('/tournaments/new-tournament-id');
    } catch (err) {
      setError('Failed to create tournament. Please try again.');
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-green-700">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-yellow-400">👑 Host Tournament</h1>
            <button 
              onClick={() => navigate('/home')}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>

        {/* Tournament Creation Form */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-2xl font-bold text-white mb-6">Create New Tournament</h2>
          
          {error && (
            <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Tournament Name */}
            <div>
              <label className="block text-gray-300 font-medium mb-2">
                Tournament Name
              </label>
              <input
                type="text"
                value={tournamentName}
                onChange={(e) => setTournamentName(e.target.value)}
                placeholder="Enter tournament name"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                required
              />
            </div>
            
            {/* Game Type */}
            <div>
              <label className="block text-gray-300 font-medium mb-2">
                Game Type
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {gameTypes.map((game) => (
                  <button
                    key={game.value}
                    type="button"
                    onClick={() => setGameType(game.value)}
                    className={`flex items-center p-4 rounded-lg border-2 transition-all ${
                      gameType === game.value
                        ? 'border-yellow-500 bg-yellow-900 bg-opacity-30'
                        : 'border-gray-600 bg-gray-700 hover:bg-gray-600'
                    }`}
                  >
                    <span className="text-2xl mr-3">{game.icon}</span>
                    <span className="font-medium">{game.label}</span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Entry Fee */}
            <div>
              <label className="block text-gray-300 font-medium mb-2">
                Entry Fee (TEST)
              </label>
              <div className="flex items-center">
                <input
                  type="number"
                  value={entryFee}
                  onChange={(e) => setEntryFee(parseFloat(e.target.value) || 0)}
                  min="0.01"
                  step="0.01"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  required
                />
                <div className="ml-3 flex items-center bg-gray-700 px-4 py-3 rounded-lg">
                  <span className="text-yellow-400 font-bold">◎</span>
                  <span className="ml-1">TEST</span>
                </div>
              </div>
              <p className="text-gray-400 text-sm mt-1">
                Total prize pool: {entryFee * maxPlayers} TEST
              </p>
            </div>
            
            {/* Max Players */}
            <div>
              <label className="block text-gray-300 font-medium mb-2">
                Maximum Players
              </label>
              <select
                value={maxPlayers}
                onChange={(e) => setMaxPlayers(parseInt(e.target.value))}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                {[2, 4, 8, 16, 32].map((num) => (
                  <option key={num} value={num}>{num} players</option>
                ))}
              </select>
            </div>
            
            {/* Duration */}
            <div>
              <label className="block text-gray-300 font-medium mb-2">
                Tournament Duration (minutes)
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 60)}
                min="10"
                max="1440"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                required
              />
              <p className="text-gray-400 text-sm mt-1">
                Estimated end time: {new Date(Date.now() + duration * 60000).toLocaleTimeString()}
              </p>
            </div>
            
            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isCreating}
                className="w-full bg-gradient-to-r from-yellow-600 to-yellow-800 hover:from-yellow-500 hover:to-yellow-700 text-black font-bold py-4 px-6 rounded-lg text-xl transition-all disabled:opacity-50"
              >
                {isCreating ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-black mr-3"></div>
                    Creating Tournament...
                  </div>
                ) : (
                  'CREATE TOURNAMENT'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Tournament Info */}
        <div className="mt-6 bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-xl font-bold text-white mb-4">Tournament Rules</h3>
          <ul className="list-disc pl-5 space-y-2 text-gray-300">
            <li>Entry fee is locked in smart contract until tournament completion</li>
            <li>Tournament starts automatically when max players join or time limit reached</li>
            <li>Prizes distributed based on final standings (1st: 50%, 2nd: 30%, 3rd: 20%)</li>
            <li>Host receives 5% fee for organizing the tournament</li>
            <li>All matches are played on-chain with verifiable randomness</li>
            <li>Disputes can be resolved through community voting</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default HostTournament;