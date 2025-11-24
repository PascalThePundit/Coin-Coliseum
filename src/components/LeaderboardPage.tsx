
import React, { useEffect, useState } from 'react';
import { useAnchor } from '../utils/anchor';
import { motion, AnimatePresence } from 'framer-motion';

const LeaderboardPage: React.FC = () => {
  const { program, connected } = useAnchor();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  useEffect(() => {
    async function fetchLeaderboard() {
      if (!connected || !program) return;
      try {
        // Fallback: fetch leaderboard PDA manually
        // Replace with your actual PDA address
        const leaderboardPDA = new (await import('@solana/web3.js')).PublicKey('YourLeaderboardPDAHere');
        const accountInfo = await program.provider.connection.getAccountInfo(leaderboardPDA);
        if (accountInfo) {
          setLeaderboard([{ wallet: 'demo', wins: 0, losses: 0 }]);
        } else {
          setLeaderboard([]);
        }
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
        setLeaderboard([]);
      }
    }
    fetchLeaderboard();
  }, [program, connected]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-yellow-200">
      <motion.h2 initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-3xl font-bold mb-4">Leaderboard</motion.h2>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-xl bg-white rounded shadow p-6">
        <table className="w-full">
          <thead>
            <tr>
              <th className="text-left py-2">Gladiator</th>
              <th className="text-left py-2">Wins</th>
              <th className="text-left py-2">Losses</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {leaderboard.length === 0 ? (
                <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <td colSpan={3}>No data yet</td>
                </motion.tr>
              ) : (
                leaderboard.map((entry, idx) => (
                  <motion.tr key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
                    <td className="py-2">{entry.wallet?.toBase58?.() || entry.wallet}</td>
                    <td className="py-2">{entry.wins}</td>
                    <td className="py-2">{entry.losses}</td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </motion.div>
    </div>
  );
};

export default LeaderboardPage;
