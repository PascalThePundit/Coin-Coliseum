import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';
import { useMemo } from 'react';
import AppWithNotifications from './AppWithNotifications';

// Components
import Landing from './components/Landing';
import Home from './components/Home';
import Arena from './components/Arena';
import Results from './components/Results';
import Leaderboard from './components/Leaderboard';
import GamePage from './components/games/GamePage';
import GrabAndGo from './components/games/GrabAndGo';
import Snake from './components/games/Snake';
import FruitSlice from './components/games/FruitSlice';
import Spectate from './components/Spectate';
import HostTournament from './components/tournaments/HostTournament';
import JoinTournament from './components/tournaments/JoinTournament';
import TournamentLobby from './components/tournaments/TournamentLobby';
import TournamentDetails from './components/tournaments/TournamentDetails';
import TransactionHistory from './components/transactions/TransactionHistory';
import EditProfile from './components/profile/EditProfile';
import GameHistory from './components/games/GameHistory';
import TokenTestPage from './components/TokenTestPage';

import '@solana/wallet-adapter-react-ui/styles.css';
import './index.css';

function App() {
  const network = WalletAdapterNetwork.Devnet;
  const endpoint = useMemo(() => clusterApiUrl(network), [network]);
  
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
    ],
    []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <Router>
            <AppWithNotifications>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/home" element={<Home />} />
                <Route path="/arena/:battleId" element={<Arena />} />
                <Route path="/results/:battleId" element={<Results />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/play/:gameId" element={<GamePage />} />
                <Route path="/play/grab" element={<GrabAndGo />} />
                <Route path="/play/snake" element={<Snake />} />
                <Route path="/play/fruit" element={<FruitSlice />} />
                <Route path="/spectate/:matchId" element={<Spectate />} />
                <Route path="/tournaments/host" element={<HostTournament />} />
                <Route path="/tournaments/join" element={<JoinTournament />} />
                <Route path="/tournaments/lobby/:tournamentId" element={<TournamentLobby />} />
                <Route path="/tournaments/:id" element={<TournamentDetails />} />
                <Route path="/transactions" element={<TransactionHistory />} />
                <Route path="/profile" element={<EditProfile />} />
                <Route path="/games" element={<GameHistory />} />
                <Route path="/token-test" element={<TokenTestPage />} />
              </Routes>
            </AppWithNotifications>
          </Router>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

export default App;