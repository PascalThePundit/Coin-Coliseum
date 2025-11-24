import { PublicKey } from '@solana/web3.js';

// Define NFT types
export type NFTType = 'ares' | 'slave' | 'zeus' | 'boogieman';

export interface NFTMetadata {
  id: string;
  type: NFTType;
  name: string;
  description: string;
  imageUrl: string;
  rarity: 'common' | 'rare' | 'legendary';
  createdAt: Date;
  metadata: Record<string, any>;
}

// Mock NFT data storage - in a real implementation, this would be on-chain or in a database
class NFTService {
  private userNFTs: Map<string, NFTMetadata[]> = new Map();
  private userStreaks: Map<string, { winStreak: number; lossStreak: number }> = new Map();

  // Get user's NFTs
  async getUserNFTs(userPublicKey: string): Promise<NFTMetadata[]> {
    return this.userNFTs.get(userPublicKey) || [];
  }

  // Get user's current streaks
  getUserStreaks(userPublicKey: string): { winStreak: number; lossStreak: number } {
    return this.userStreaks.get(userPublicKey) || { winStreak: 0, lossStreak: 0 };
  }

  // Award NFT based on game result
  async awardNFT(
    userPublicKey: string, 
    isWinner: boolean,
    gameId?: string
  ): Promise<NFTMetadata | null> {
    try {
      // Get current streaks
      const streaks = this.getUserStreaks(userPublicKey);
      
      // Update streaks based on result
      if (isWinner) {
        streaks.winStreak += 1;
        streaks.lossStreak = 0;
      } else {
        streaks.lossStreak += 1;
        streaks.winStreak = 0;
      }
      
      // Save updated streaks
      this.userStreaks.set(userPublicKey, streaks);
      
      // Always award basic NFT
      let nftType: NFTType = isWinner ? 'ares' : 'slave';
      let rarity: 'common' | 'legendary' = 'common';
      
      // Create basic NFT metadata
      const basicNFT: NFTMetadata = this.createNFTMetadata(nftType, rarity, streaks);
      
      // Add basic NFT to user's collection
      const userNFTs = this.userNFTs.get(userPublicKey) || [];
      userNFTs.push(basicNFT);
      
      // Check for special rewards based on streaks
      let legendaryNFT: NFTMetadata | null = null;
      if (streaks.winStreak >= 20) {
        // Award Zeus NFT for 20 consecutive wins
        legendaryNFT = this.createNFTMetadata('zeus', 'legendary', streaks);
        userNFTs.push(legendaryNFT);
        // Reset win streak after achieving legendary reward
        streaks.winStreak = 0;
        this.userStreaks.set(userPublicKey, streaks);
      } else if (streaks.lossStreak >= 20) {
        // Award Boogieman NFT for 20 consecutive losses
        legendaryNFT = this.createNFTMetadata('boogieman', 'legendary', streaks);
        userNFTs.push(legendaryNFT);
        // Reset loss streak after achieving legendary reward
        streaks.lossStreak = 0;
        this.userStreaks.set(userPublicKey, streaks);
      }
      
      // Save updated NFT collection
      this.userNFTs.set(userPublicKey, userNFTs);
      
      // In a real implementation, you would:
      // 1. Call the NFT minting program to mint the NFT
      // 2. Transfer the NFT to the user's wallet
      // 3. Store the NFT metadata on-chain or in a database
      
      // Return the last awarded NFT (either the basic one or the legendary one if awarded)
      return legendaryNFT || basicNFT;
    } catch (error) {
      console.error('Error awarding NFT:', error);
      return null;
    }
  }

  // Create NFT metadata based on type and rarity
  private createNFTMetadata(
    type: NFTType, 
    rarity: 'common' | 'legendary',
    streaks: { winStreak: number; lossStreak: number }
  ): NFTMetadata {
    const id = `nft_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const createdAt = new Date();
    
    switch (type) {
      case 'ares':
        return {
          id,
          type: 'ares',
          name: 'ARES Warrior',
          description: 'Awarded for a victorious battle in the arena',
          imageUrl: '🥷',
          rarity,
          createdAt,
          metadata: {
            winStreak: streaks.winStreak,
            awardedFor: 'win'
          }
        };
      
      case 'slave':
        return {
          id,
          type: 'slave',
          name: 'Defeated Slave',
          description: 'Mark of a fallen warrior',
          imageUrl: '🧍',
          rarity,
          createdAt,
          metadata: {
            lossStreak: streaks.lossStreak,
            awardedFor: 'loss'
          }
        };
      
      case 'zeus':
        return {
          id,
          type: 'zeus',
          name: 'ZEUS Almighty',
          description: `Divine reward for an incredible ${streaks.winStreak}-win streak!`,
          imageUrl: '⚡',
          rarity: 'legendary',
          createdAt,
          metadata: {
            winStreak: streaks.winStreak,
            awardedFor: '20_win_streak'
          }
        };
      
      case 'boogieman':
        return {
          id,
          type: 'boogieman',
          name: 'BOOGIEMAN Terror',
          description: `Feared reward for an unfortunate ${streaks.lossStreak}-loss streak...`,
          imageUrl: '👻',
          rarity: 'legendary',
          createdAt,
          metadata: {
            lossStreak: streaks.lossStreak,
            awardedFor: '20_loss_streak'
          }
        };
      
      default:
        throw new Error(`Unknown NFT type: ${type}`);
    }
  }

  // Get user stats
  async getUserStats(userPublicKey: string): Promise<{
    total: number;
    wins: number;
    losses: number;
    winStreak: number;
    lossStreak: number;
    legendary: number;
  }> {
    const nfts = await this.getUserNFTs(userPublicKey);
    const streaks = this.getUserStreaks(userPublicKey);
    
    // Count wins and losses based on the metadata rather than just the NFT type
    // This is because we award both basic and legendary NFTs for streak completions
    const wins = nfts.filter(nft => 
      nft.metadata.awardedFor === 'win' || 
      nft.metadata.awardedFor === '20_win_streak'
    ).length;
    
    const losses = nfts.filter(nft => 
      nft.metadata.awardedFor === 'loss' || 
      nft.metadata.awardedFor === '20_loss_streak'
    ).length;
    
    const legendary = nfts.filter(nft => nft.rarity === 'legendary').length;
    
    return {
      total: nfts.length,
      wins,
      losses,
      winStreak: streaks.winStreak,
      lossStreak: streaks.lossStreak,
      legendary
    };
  }
}

// Export singleton instance
export const nftService = new NFTService();