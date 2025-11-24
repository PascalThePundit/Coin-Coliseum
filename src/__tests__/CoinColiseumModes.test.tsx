import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ArenaPage from '../components/ArenaPage';
import ResultsPage from '../components/ResultsPage';
import LandingPage from '../components/LandingPage';

describe('Coin Coliseum Modes', () => {
  test('LandingPage mode selector works', () => {
    render(<LandingPage />);
    expect(screen.getByText(/Skill Arena/)).toBeInTheDocument();
    expect(screen.getByText(/Luck Arena/)).toBeInTheDocument();
  });

  test('ArenaPage renders Skill mode UI', () => {
    render(<ArenaPage />);
    expect(screen.getByText(/Arena/)).toBeInTheDocument();
    expect(screen.getByText(/Commit Phase/)).toBeInTheDocument();
    expect(screen.getByText(/Reveal Phase/)).toBeInTheDocument();
  });

  test('ArenaPage renders Luck mode UI', () => {
    // Simulate mode switch
    render(<ArenaPage />);
    fireEvent.click(screen.getByText(/Luck Arena/));
    expect(screen.getByText(/RNG Round Animation/)).toBeInTheDocument();
  });

  test('ResultsPage shows mode, score, winner', () => {
    render(<ResultsPage />);
    expect(screen.getByText(/Battle Results/)).toBeInTheDocument();
    expect(screen.getByText(/Mode Played/)).toBeInTheDocument();
    expect(screen.getByText(/Final Score/)).toBeInTheDocument();
    expect(screen.getByText(/Winner/)).toBeInTheDocument();
  });
});
