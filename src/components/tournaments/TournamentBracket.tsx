import React from 'react';

interface Match {
  id: string;
  player1: string;
  player2: string;
  winner: string | null;
  round: number;
}

interface TournamentBracketProps {
  matches: Match[];
}

const TournamentBracket: React.FC<TournamentBracketProps> = ({ matches }) => {
  // Group matches by round
  const rounds = matches.reduce((acc, match) => {
    if (!acc[match.round]) {
      acc[match.round] = [];
    }
    acc[match.round].push(match);
    return acc;
  }, {} as Record<number, Match[]>);

  const roundNames = ['Final', 'Semi-Final', 'Quarter-Final', 'Round of 16'];

  return (
    <div className="bg-gradient-to-b from-green-900 to-black rounded-xl p-6 border border-green-800 shadow-lg">
      <h2 className="text-3xl font-bold text-yellow-400 mb-6 flex items-center">
        <span>🏆 Tournament Bracket</span>
      </h2>
      
      <div className="overflow-x-auto">
        <div className="flex space-x-8 min-w-max">
          {Object.keys(rounds)
            .sort((a, b) => parseInt(b) - parseInt(a))
            .map((roundKey) => {
              const round = parseInt(roundKey);
              const matchesInRound = rounds[round];
              const roundName = roundNames[round] || `Round ${round + 1}`;
              
              return (
                <div key={round} className="flex flex-col items-center">
                  <h3 className="text-xl font-bold text-green-300 mb-4">{roundName}</h3>
                  <div className="space-y-4">
                    {matchesInRound.map((match) => (
                      <div 
                        key={match.id} 
                        className="bg-gray-800 rounded-lg p-4 border border-green-700 w-64 transition-all duration-300 hover:border-yellow-400"
                      >
                        <div className="flex justify-between items-center mb-2">
                          <div className={`flex-1 text-center py-2 px-3 rounded ${match.winner === match.player1 ? 'bg-green-700 text-white' : 'bg-gray-700 text-gray-300'}`}>
                            <span className="truncate block">{match.player1 || 'TBD'}</span>
                          </div>
                          <div className="mx-2 text-green-400">VS</div>
                          <div className={`flex-1 text-center py-2 px-3 rounded ${match.winner === match.player2 ? 'bg-green-700 text-white' : 'bg-gray-700 text-gray-300'}`}>
                            <span className="truncate block">{match.player2 || 'TBD'}</span>
                          </div>
                        </div>
                        {match.winner && (
                          <div className="text-center text-yellow-400 font-bold mt-2">
                            Winner: {match.winner}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default TournamentBracket;