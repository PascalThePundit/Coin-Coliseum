import React, { useState } from 'react';
import { useAnchor } from '../../utils/anchor';
import { web3 } from '@project-serum/anchor';
import { toast, ToastContainer } from 'react-toastify';
import { useTokenBalance } from '../../utils/token';

const TournamentCreation: React.FC = () => {
  const { program, publicKey } = useAnchor();
  const [stake, setStake] = useState<string>('');
  const [competitorCount, setCompetitorCount] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [tournamentCode, setTournamentCode] = useState<string>('');
  
  // Get token balance
  const { balance: tokenBalance, loading: tokenLoading } = useTokenBalance(
    process.env.REACT_APP_TOKEN_MINT_ADDRESS || ''
  );

  const generateTournamentCode = () => {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  const handleCreateTournament = async () => {
    if (!program || !publicKey) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!stake || !competitorCount) {
      toast.error('Please fill in all fields');
      return;
    }

    const stakeAmount = parseFloat(stake);
    const maxParticipants = parseInt(competitorCount);

    if (isNaN(stakeAmount) || stakeAmount <= 0) {
      toast.error('Please enter a valid stake amount');
      return;
    }

    // Enforce minimum stake of 0.05 TEST for all tournaments
    if (stakeAmount < 0.05) {
      toast.error('Minimum stake is 0.05 TEST. Please increase your stake to play.');
      return;
    }

    if (isNaN(maxParticipants) || maxParticipants < 2) {
      toast.error('Please enter a valid competitor count (minimum 2)');
      return;
    }

    // Check if user has enough tokens
    if (stakeAmount > tokenBalance) {
      toast.error(`Insufficient TEST tokens. Your balance: ${tokenBalance.toFixed(2)} TEST`);
      return;
    }

    setIsLoading(true);
    try {
      const code = generateTournamentCode();
      setTournamentCode(code);
      
      // Calculate total prize pool (stake amount * max participants)
      const totalPrizePool = stakeAmount * maxParticipants;
      
      // In a real implementation, you would call the program's create_tournament function here
      // For now, we'll just simulate the process
      console.log('Creating tournament with:', { code, stakeAmount, maxParticipants, totalPrizePool });
      
      // Simulate token transfer for staking
      console.log(`Staking ${stakeAmount} TEST tokens for tournament entry`);
      console.log(`Total prize pool: ${totalPrizePool} TEST tokens`);
      
      toast.success('Tournament created successfully!');
    } catch (error) {
      console.error('Error creating tournament:', error);
      toast.error('Failed to create tournament');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(tournamentCode);
    toast.success('Tournament code copied to clipboard!', {
      position: "top-center",
      autoClose: 2000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  return (
    <div className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800 shadow-lg">
      <h2 className="text-3xl font-bold text-yellow-400 mb-6 flex items-center">
        <span>🏆 Create Tournament</span>
      </h2>
      
      <div className="space-y-6">
        <div>
          <label className="block text-green-300 font-medium mb-2">
            Stake Amount (TEST)
          </label>
          <div className="relative">
            <input
              type="number"
              value={stake}
              onChange={(e) => setStake(e.target.value)}
              className="w-full bg-gray-800 border border-green-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Enter stake amount"
              min="0"
              step="0.1"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-green-400 font-bold">
              TEST
            </div>
          </div>
          <div className="text-sm text-gray-400 mt-1">
            Your balance: {tokenLoading ? 'Loading...' : `${tokenBalance.toFixed(2)} TEST`}
          </div>
        </div>
        
        <div>
          <label className="block text-green-300 font-medium mb-2">
            Competitor Count
          </label>
          <input
            type="number"
            value={competitorCount}
            onChange={(e) => setCompetitorCount(e.target.value)}
            className="w-full bg-gray-800 border border-green-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Enter number of competitors"
            min="2"
          />
        </div>
        
        <button
          onClick={handleCreateTournament}
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Creating Tournament...
            </span>
          ) : (
            'Create Tournament'
          )}
        </button>
        
        {tournamentCode && (
          <div className="mt-6 p-4 bg-gray-800 rounded-lg border border-green-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-green-300 font-medium mb-1">Tournament Code</h3>
                <p className="text-2xl font-bold text-yellow-400">{tournamentCode}</p>
              </div>
              <button
                onClick={copyToClipboard}
                className="bg-green-700 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center transition duration-300"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                  <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                </svg>
                Copy
              </button>
            </div>
          </div>
        )}
      </div>
      
      <ToastContainer />
    </div>
  );
};

export default TournamentCreation;