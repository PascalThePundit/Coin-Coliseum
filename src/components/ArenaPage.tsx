import React from 'react';

const ArenaPage: React.FC = () => {
  // ...existing code...
  // Simulated state for demo
  const [mode, setMode] = React.useState<'skill' | 'luck'>('skill');
  const [rounds, setRounds] = React.useState<Array<'P1'|'P2'|'Draw'|null>>(mode === 'skill' ? Array(5).fill(null) : Array(10).fill(null));
  const [playerWins, setPlayerWins] = React.useState<[number, number]>([0, 0]);
  const [commit, setCommit] = React.useState('');
  const [revealMove, setRevealMove] = React.useState<'Rock'|'Paper'|'Scissors'|''>('');
  const [salt, setSalt] = React.useState('');
  const [showSuddenDeath, setShowSuddenDeath] = React.useState(false);
  // ...existing code...
  // Dramatic sudden death overlay
  const SuddenDeathOverlay = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50 animate-pulse">
      <div className="text-5xl font-extrabold text-yellow-400 drop-shadow-lg animate-bounce">
        ⚡ SUDDEN DEATH — One Last Fight! ⚔️
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300 relative">
      <h2 className="text-3xl font-bold mb-4">Arena ({mode === 'skill' ? 'Skill Arena' : 'Luck Arena'})</h2>
      <div className="flex gap-8 items-center mb-8">
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 bg-yellow-400 rounded-full mb-2" />
          <span>Player 1</span>
        </div>
        <span className="text-4xl">⚔️</span>
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 bg-red-400 rounded-full mb-2" />
          <span>Player 2</span>
        </div>
      </div>
      {/* Scoreboard */}
      <div className="flex gap-2 mb-8">
        {rounds.map((r, i) => (
          <div key={i} className={`w-10 h-10 border-2 rounded-full flex items-center justify-center text-xl ${r === 'P1' ? 'bg-yellow-300 border-yellow-600' : r === 'P2' ? 'bg-red-300 border-red-600' : r === 'Draw' ? 'bg-gray-300 border-gray-600' : 'bg-white border-gray-400'}`}>{r ? r : '?'}</div>
        ))}
      </div>
      {/* RPS Commit/Reveal UI for Skill Mode */}
      {mode === 'skill' && (
        <div className="mb-6 w-full max-w-md flex flex-col gap-4 items-center">
          <div className="font-bold">Commit Phase</div>
          <input type="text" placeholder="Commit Hash" value={commit} onChange={e => setCommit(e.target.value)} className="px-2 py-1 border rounded w-full" />
          <div className="font-bold">Reveal Phase</div>
          <select value={revealMove} onChange={e => setRevealMove(e.target.value as any)} className="px-2 py-1 border rounded w-full">
            <option value="">Select Move</option>
            <option value="Rock">Rock</option>
            <option value="Paper">Paper</option>
            <option value="Scissors">Scissors</option>
          </select>
          <input type="text" placeholder="Salt" value={salt} onChange={e => setSalt(e.target.value)} className="px-2 py-1 border rounded w-full" />
          <button className="px-6 py-2 bg-blue-500 text-white rounded shadow hover:bg-blue-600">Submit Reveal</button>
        </div>
      )}
      {/* Luck Mode RNG Animation */}
      {mode === 'luck' && (
        <div className="mb-6 w-full max-w-md flex flex-col gap-4 items-center">
          <div className="font-bold text-lg">RNG Round Animation</div>
          <button className="px-6 py-2 bg-green-500 text-white rounded shadow hover:bg-green-600">Play RNG Round</button>
        </div>
      )}
      {/* Sudden Death Overlay */}
      {showSuddenDeath && <SuddenDeathOverlay />}
    </div>
  );
};

export default ArenaPage;
