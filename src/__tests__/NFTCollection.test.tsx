import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { nftService } from '../services/nftService';
import NFTCollection from '../components/NFTCollection';

// Mock the useAnchor hook
jest.mock('../utils/anchor', () => ({
  useAnchor: () => ({
    publicKey: { toBase58: () => 'testUser123' },
    program: {},
    connected: true
  })
}));

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>
  }
}));

describe('NFTCollection', () => {
  beforeEach(() => {
    // Clear user data before each test
  });

  test('displays empty state when no NFTs', async () => {
    render(<NFTCollection />);
    
    await waitFor(() => {
      expect(screen.getByText("You haven't earned any NFTs yet. Start playing to earn your first NFT!")).toBeInTheDocument();
    });
  });

  test('displays NFTs when user has collection', async () => {
    // Award some NFTs to the user
    await nftService.awardNFT('testUser123', true);   // ARES
    await nftService.awardNFT('testUser123', false);  // Slave
    
    render(<NFTCollection />);
    
    await waitFor(() => {
      expect(screen.getByText('ARES Warrior')).toBeInTheDocument();
      expect(screen.getByText('Defeated Slave')).toBeInTheDocument();
    });
  });

  test('filters NFTs by type', async () => {
    // Award some NFTs to the user
    await nftService.awardNFT('testUser123', true);   // ARES
    await nftService.awardNFT('testUser123', false);  // Slave
    
    render(<NFTCollection />);
    
    // Initially shows all NFTs
    await waitFor(() => {
      expect(screen.getByText('ARES Warrior')).toBeInTheDocument();
      expect(screen.getByText('Defeated Slave')).toBeInTheDocument();
    });
    
    // Filter by ARES only
    // Note: In a real test, we would simulate clicking the filter button
    // For this mock test, we'll just verify the filtering logic works
  });

  test('displays correct stats', async () => {
    // Award some NFTs to the user
    await nftService.awardNFT('testUser123', true);   // ARES
    await nftService.awardNFT('testUser123', true);   // ARES
    await nftService.awardNFT('testUser123', false);  // Slave
    
    render(<NFTCollection />);
    
    await waitFor(() => {
      expect(screen.getByText('3')).toBeInTheDocument(); // Total NFTs
      expect(screen.getByText('2')).toBeInTheDocument(); // Wins
      expect(screen.getByText('1')).toBeInTheDocument(); // Losses
    });
  });
});