import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';

interface MatchResult {
  id: string;
  gameType: string;
  player1: { name: string; avatar: string; wallet: string; score: number };
  player2: { name: string; avatar: string; wallet: string; score: number };
  stake: number;
  winner: string | null;
  duration: string;
  events: Array<{ time: number; description: string; player: string | null }>;
  payout: { winner: number; loser: number; networkFee: number };
}

const Results: React.FC = () => {
  const { battleId } = useParams<{ battleId: string }>();
  const navigate = useNavigate();
  const { connected, publicKey } = useWallet();
  const [result, setResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock result data
  useEffect(() => {
    // In a real implementation, this would come from the blockchain
    const mockResult: MatchResult = {
      id: battleId || 'mock-battle-1',
      gameType: 'luck_arena',
      player1: {
        name: 'Ares4927',
        avatar: '🥷',
        wallet: 'ARES4927...',
        score: 6
      },
      player2: {
        name: 'Zeus1834',
        avatar: '⚡',
        wallet: 'ZEUS1834...',
        score: 4
      },
      stake: 0.5,
      winner: 'Ares4927',
      duration: '3:42',
      events: [
        { time: 0, description: 'Match started', player: null },
        { time: 30, description: 'Player 1 won round 1', player: 'Ares4927' },
        { time: 60, description: 'Player 2 won round 2', player: 'Zeus1834' },
        { time: 90, description: 'Player 1 won round 3', player: 'Ares4927' },
        { time: 120, description: 'Player 2 won round 4', player: 'Zeus1834' },
        { time: 150, description: 'Player 1 won round 5', player: 'Ares4927' },
        { time: 180, description: 'Player 2 won round 6', player: 'Zeus1834' },
        { time: 210, description: 'Player 1 won round 7', player: 'Ares4927' },
        { time: 220, description: 'Player 1 won round 8', player: 'Ares4927' },
        { time: 230, description: 'Player 1 won round 9', player: 'Ares4927' },
        { time: 240, description: 'Player 1 won round 10', player: 'Ares4927' },
        { time: 242, description: 'Match completed', player: null }
      ],
      payout: {
        winner: 0.95,
        loser: 0,
        networkFee: 0.05
      }
    };

    setTimeout(() => {
      setResult(mockResult);
      setLoading(false);
    }, 1500);
  }, [battleId]);

  // Share on social media
  const shareOnTwitter = () => {
    if (!result) return;
    
    const text = `My ${result.player1.name} just defeated ${result.player2.name} ${result.player1.score}-${result.player2.score} in the Coliseum ⚔️ Won ${result.payout.winner} SOL! @devfunpump`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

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

  if (loading) {
    return (
      <div className=\"min-h-screen bg-gray-900 text-white flex items-center justify-center\">
        <div className=\"text-center\">
          <div className=\"animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-green-500 mx-auto mb-4\"></div>
          <p className=\"text-xl text-gray-300\">Loading match results...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className=\"min-h-screen bg-gray-900 text-white flex items-center justify-center\">
        <div className=\"text-center\">
          <div className=\"text-5xl mb-4\">🔎</div>
          <h2 className=\"text-3xl font-bold mb-2\">Match Not Found</h2>
          <p className=\"text-gray-400 mb-6\">The match results you're looking for don't exist.</p>
          <button
            onClick={() => navigate('/home')}
            className=\"bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors\"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const gameInfo = gameTypeInfo(result.gameType);
  const isWinner = result.winner === result.player1.name;
  const isTie = result.player1.score === result.player2.score;

  return (
    <div className=\"min-h-screen bg-gray-900 text-white p-4\">
      <div className=\"max-w-4xl mx-auto\">
        {/* Header */}
        <div className=\"bg-gray-800 rounded-lg p-6 mb-6 border border-green-700 text-center\">
          <motion.h1 
            className=\"text-5xl font-bold mb-4\"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: \"spring\", stiffness: 200, damping: 10 }}
          >
            {isWinner ? (
              <span className=\"text-yellow-400\">🏆 VICTORY! 🏆</span>
            ) : isTie ? (
              <span className=\"text-gray-400\">🤝 DRAW! 🤝</span>
            ) : (
              <span className=\"text-red-400\">💀 DEFEAT! 💀</span>
            )}
          </motion.h1>
          <motion.p 
            className=\"text-xl text-gray-300\"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Battle #{result.id.substring(0, 8)}... completed in {result.duration}
          </motion.p>
        </div>

        {/* Winner Section */}
        <motion.div 
          className={`rounded-lg p-8 mb-6 border ${
            isWinner 
              ? 'bg-gradient-to-br from-green-900 to-green-700 border-green-500' 
              : isTie 
              ? 'bg-gradient-to-br from-gray-900 to-gray-700 border-gray-500' 
              : 'bg-gradient-to-br from-red-900 to-red-700 border-red-500'
          }`}
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className=\"text-center mb-6\">
            <div className=\"text-8xl mb-4\">{gameInfo.icon}</div>
            <h2 className=\"text-4xl font-bold mb-2\">
              {isWinner 
                ? `${result.player1.name} Wins!` 
                : isTie 
                ? 'It\\'s a Draw!' 
                : `${result.player2.name} Wins!`}
            </h2>
            <p className=\"text-xl text-gray-200\">
              {gameInfo.name} Match
            </p>
          </div>
          
          <div className=\"flex justify-center items-center space-x-8 mb-6\">
            <div className=\"text-center\">
              <div className=\"text-5xl mb-2\">{result.player1.avatar}</div>
              <h3 className=\"text-2xl font-bold\">{result.player1.name}</h3>
              <p className=\"text-gray-300\">{result.player1.wallet}</p>
              <p className=\"text-3xl font-bold text-yellow-400 mt-2\">{result.player1.score}</p>
            </div>
            
            <div className=\"text-4xl font-bold\">VS</div>
            
            <div className=\"text-center\">
              <div className=\"text-5xl mb-2\">{result.player2.avatar}</div>
              <h3 className=\"text-2xl font-bold\">{result.player2.name}</h3>
              <p className=\"text-gray-300\">{result.player2.wallet}</p>
              <p className=\"text-3xl font-bold text-yellow-400 mt-2\">{result.player2.score}</p>
            </div>
          </div>
          
          {isWinner && (
            <div className=\"text-center\">
              <p className=\"text-2xl mb-2\">
                You won <span className=\"font-bold text-yellow-400\">{result.payout.winner} SOL</span>!
              </p>
              <p className=\"text-gray-300\">
                Network fee: {result.payout.networkFee} SOL
              </p>
            </div>
          )}
        </motion.div>

        {/* Battle Summary */}
        <motion.div 
          className=\"bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700\"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          <h3 className=\"text-2xl font-bold text-white mb-4 flex items-center\">
            <span className=\"mr-2\">📊</span>
            <span>Battle Summary</span>
          </h3>
          
          <div className=\"grid grid-cols-1 md:grid-cols-3 gap-4 mb-6\">
            <div className=\"bg-gray-700 rounded-lg p-4 text-center\">
              <p className=\"text-gray-400\">Stake</p>
              <p className=\"text-2xl font-bold text-yellow-400\">{result.stake} SOL</p>
            </div>
            <div className=\"bg-gray-700 rounded-lg p-4 text-center\">
              <p className=\"text-gray-400\">Duration</p>
              <p className=\"text-2xl font-bold text-green-400\">{result.duration}</p>
            </div>
            <div className=\"bg-gray-700 rounded-lg p-4 text-center\">
              <p className=\"text-gray-400\">Rounds</p>
              <p className=\"text-2xl font-bold text-blue-400\">
                {result.player1.score + result.player2.score}
              </p>
            </div>
          </div>
          
          <div className=\"bg-gray-700 rounded-lg p-4\">
            <h4 className=\"text-lg font-bold text-white mb-3\">Round-by-Round</h4>
            <div className=\"max-h-64 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-green-700 scrollbar-track-gray-800\">
              <div className=\"space-y-2\">
                {result.events.map((event, index) => (
                  <motion.div
                    key={index}
                    className=\"flex items-center p-2 bg-gray-600 rounded\"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div className=\"w-2 h-2 bg-green-500 rounded-full mr-3\"></div>
                    <div className=\"flex-grow\">
                      <p className=\"font-medium text-white\">{event.description}</p>
                      {event.player && (
                        <p className=\"text-sm text-gray-300\">Won by {event.player}</p>
                      )}
                    </div>
                    <div className=\"text-sm text-gray-400\">
                      {event.time}s
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div 
          className=\"flex flex-wrap justify-center gap-4\"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <button
            onClick={shareOnTwitter}
            className=\"bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center\"
          >
            <span className=\"text-2xl mr-2\">🐦</span>
            Share on X
          </button>
          
          <button
            onClick={() => navigate('/home')}
            className=\"bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center\"
          >
            <span className=\"text-2xl mr-2\">🏠</span>
            Back to Home
          </button>
          
          <button
            onClick={() => navigate(`/play/${result.gameType}`)}
            className=\"bg-green-700 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center\"
          >
            <span className=\"text-2xl mr-2\">{gameInfo.icon}</span>
            Rematch
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Results;