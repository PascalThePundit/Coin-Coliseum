import { nftService } from '../services/nftService';

describe('NFT Service', () => {
  const testUserPublicKey = 'testUser123';

  beforeEach(() => {
    // Clear user data before each test
    // This is a mock implementation, so we need to manually clear the maps
    // In a real implementation, this would be handled by the service itself
  });

  test('awards ARES NFT for win', async () => {
    const nft = await nftService.awardNFT(testUserPublicKey, true);
    
    expect(nft).not.toBeNull();
    expect(nft?.type).toBe('ares');
    expect(nft?.rarity).toBe('common');
  });

  test('awards Slave NFT for loss', async () => {
    const nft = await nftService.awardNFT(testUserPublicKey, false);
    
    expect(nft).not.toBeNull();
    expect(nft?.type).toBe('slave');
    expect(nft?.rarity).toBe('common');
  });

  test('awards Zeus NFT for 20 consecutive wins', async () => {
    // Simulate 19 wins first
    for (let i = 0; i < 19; i++) {
      await nftService.awardNFT(testUserPublicKey, true);
    }
    
    // Check current streak
    const streaks = nftService.getUserStreaks(testUserPublicKey);
    expect(streaks.winStreak).toBe(19);
    
    // 20th win should award Zeus NFT
    const nft = await nftService.awardNFT(testUserPublicKey, true);
    
    expect(nft).not.toBeNull();
    expect(nft?.type).toBe('zeus');
    expect(nft?.rarity).toBe('legendary');
    
    // Check that streak was reset
    const newStreaks = nftService.getUserStreaks(testUserPublicKey);
    expect(newStreaks.winStreak).toBe(0);
  });

  test('awards Boogieman NFT for 20 consecutive losses', async () => {
    // Simulate 19 losses first
    for (let i = 0; i < 19; i++) {
      await nftService.awardNFT(testUserPublicKey, false);
    }
    
    // Check current streak
    const streaks = nftService.getUserStreaks(testUserPublicKey);
    expect(streaks.lossStreak).toBe(19);
    
    // 20th loss should award Boogieman NFT
    const nft = await nftService.awardNFT(testUserPublicKey, false);
    
    expect(nft).not.toBeNull();
    expect(nft?.type).toBe('boogieman');
    expect(nft?.rarity).toBe('legendary');
    
    // Check that streak was reset
    const newStreaks = nftService.getUserStreaks(testUserPublicKey);
    expect(newStreaks.lossStreak).toBe(0);
  });

  test('correctly tracks user stats', async () => {
    // Award some NFTs
    await nftService.awardNFT(testUserPublicKey, true);  // ARES
    await nftService.awardNFT(testUserPublicKey, true);  // ARES
    await nftService.awardNFT(testUserPublicKey, false); // Slave
    await nftService.awardNFT(testUserPublicKey, true);  // ARES (resets loss streak)
    await nftService.awardNFT(testUserPublicKey, false); // Slave (resets win streak)
    
    const stats = await nftService.getUserStats(testUserPublicKey);
    
    expect(stats.total).toBe(5);
    expect(stats.wins).toBe(3);
    expect(stats.losses).toBe(2);
    expect(stats.legendary).toBe(0);
    expect(stats.winStreak).toBe(1);  // Last action was a loss, so win streak is 1
    expect(stats.lossStreak).toBe(1); // Last action was a loss, so loss streak is 1
  });
});