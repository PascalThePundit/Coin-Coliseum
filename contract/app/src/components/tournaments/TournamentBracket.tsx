import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface Participant {
  id: string;
  name: string;
  avatar: string;
  score: number;
}

interface Match {
  id: string;
  player1: Participant | null;
  player2: Participant | null;
  winner: string | null;
  status: 'pending' | 'active' | 'completed';
}

interface TournamentBracketProps {
  participants: Participant[];
  onMatchComplete: (matchId: string, winnerId: string) => void;
}

const TournamentBracket: React.FC<TournamentBracketProps> = ({ 
  participants, 
  onMatchComplete 
}) => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [currentRound, setCurrentRound] = useState(1);

  // Initialize bracket when participants change
  React.useEffect(() => {
    if (participants.length > 0) {
      // Create initial matches for first round
      const initialMatches: Match[] = [];
      for (let i = 0; i < participants.length; i += 2) {
        initialMatches.push({
          id: `match-${Date.now()}-${i/2}`,
          player1: participants[i] || null,
          player2: participants[i+1] || null,
          winner: null,
          status: participants[i+1] ? 'pending' : 'completed' // Auto-win if no opponent
        });
      }
      setMatches(initialMatches);
    }
  }, [participants]);

  const handleMatchComplete = (matchId: string, winnerId: string) => {
    setMatches(prev => 
      prev.map(match => 
        match.id === matchId 
          ? { ...match, winner: winnerId, status: 'completed' } 
          : match
      )
    );
    onMatchComplete(matchId, winnerId);
  };

  // Group matches by round
  const groupedMatches = matches.reduce((acc, match) => {
    const round = Math.floor(Math.log2(matches.length / (matches.indexOf(match) + 1))) + 1;
    if (!acc[round]) acc[round] = [];
    acc[round].push(match);
    return acc;
  }, {} as Record<number, Match[]>);

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h2 className="text-2xl font-bold text-white mb-6">Tournament Bracket</h2>
      
      <div className="overflow-x-auto">
        <div className="flex space-x-8 min-w-max">
          {Object.entries(groupedMatches).map(([round, roundMatches]) => (
            <div key={round} className="flex flex-col">
              <h3 className="text-lg font-bold text-yellow-400 mb-4 text-center">
                Round {round}
              </h3>
              <div className="space-y-6">
                {roundMatches.map((match) => (
                  <motion.div
                    key={match.id}
                    className={`bg-gray-700 rounded-lg p-4 border-2 ${
                      match.status === 'active' 
                        ? 'border-green-500 shadow-lg shadow-green-500/20' 
                        : match.status === 'completed'
                        ? 'border-gray-600'
                        : 'border-gray-600'
                    }`}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="space-y-3">
                      {/* Player 1 */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center mr-2">
                            {match.player1?.avatar || '👤'}
                          </div>
                          <span className="font-medium text-white">
                            {match.player1?.name || 'TBD'}
                          </span>
                        </div>
                        {match.winner === match.player1?.id && (
                          <span className="text-green-400 font-bold">WINNER</span>
                        )}
                      </div>
                      
                      <div className="text-center text-gray-500">VS</div>
                      
                      {/* Player 2 */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center mr-2">
                            {match.player2?.avatar || '👤'}
                          </div>
                          <span className="font-medium text-white">
                            {match.player2?.name || 'TBD'}
                          </span>
                        </div>
                        {match.winner === match.player2?.id && (
                          <span className="text-green-400 font-bold">WINNER</span>
                        )}
                      </div>
                    </div>
                    
                    {/* Match controls (for active matches) */}
                    {match.status === 'active' && (
                      <div className="mt-4 flex space-x-2">
                        <button
                          onClick={() => match.player1 && handleMatchComplete(match.id, match.player1.id)}
                          disabled={!match.player1}
                          className="flex-1 bg-green-700 hover:bg-green-600 text-white py-2 px-3 rounded text-sm disabled:opacity-50"
                        >
                          {match.player1?.name || 'Player 1'} Wins
                        </button>
                        <button
                          onClick={() => match.player2 && handleMatchComplete(match.id, match.player2.id)}
                          disabled={!match.player2}
                          className="flex-1 bg-green-700 hover:bg-green-600 text-white py-2 px-3 rounded text-sm disabled:opacity-50"
                        >
                          {match.player2?.name || 'Player 2'} Wins
                        </button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TournamentBracket;