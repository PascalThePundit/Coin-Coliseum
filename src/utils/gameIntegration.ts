// This is a demonstration of how the NFT service would be integrated into the game flow
// This file is for demonstration purposes only and would not be used in the actual application

import { nftService } from '../services/nftService';

// Simulate a game result
async function handleGameResult(playerPublicKey: string, isWinner: boolean) {
  console.log(`Game completed. Player ${isWinner ? 'won' : 'lost'}`);
  
  // Award NFT based on game result
  const awardedNFT = await nftService.awardNFT(playerPublicKey, isWinner);
  
  if (awardedNFT) {
    console.log(`Awarded NFT: ${awardedNFT.name} (${awardedNFT.type})`);
    
    // In a real implementation, you would:
    // 1. Show a notification to the player about their awarded NFT
    // 2. Update the UI to reflect the new NFT in their collection
    // 3. Potentially show a special animation for legendary NFTs
    
    if (awardedNFT.rarity === 'legendary') {
      console.log('🎉 Legendary NFT awarded! 🎉');
      // Show special celebration animation
    }
  }
  
  // Update player's stats display
  const stats = await nftService.getUserStats(playerPublicKey);
  const streaks = nftService.getUserStreaks(playerPublicKey);
  
  console.log(`Player stats: ${stats.wins} wins, ${stats.losses} losses`);
  console.log(`Current streaks: ${streaks.winStreak} win streak, ${streaks.lossStreak} loss streak`);
}

// Example usage:
// handleGameResult('player1PublicKey', true);  // Player won
// handleGameResult('player1PublicKey', false); // Player lost

export { handleGameResult };