import React from 'react';
import './index.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import SkillArena from './components/SkillArena';
import LuckArena from './components/LuckArena';
import ResultsPage from './components/ResultsPage';
import LeaderboardPage from './components/LeaderboardPage';
import HomePage from './components/HomePage';
import TournamentPage from './components/tournaments/TournamentPage';
import FreePlayPage from './components/freeplay/FreePlayPage';
import NFTCollection from './components/NFTCollection';

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/arena/skill/:id" element={<SkillArena />} />
        <Route path="/arena/luck/:id" element={<LuckArena />} />
        <Route path="/arena/skill/live/:id" element={<SkillArena />} />
        <Route path="/arena/luck/live/:id" element={<LuckArena />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/tournaments" element={<TournamentPage />} />
        <Route path="/freeplay" element={<FreePlayPage />} />
        <Route path="/nft-collection" element={<NFTCollection />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;