# NFT Rewards System

## Overview
The Coin Coliseum NFT rewards system automatically awards players with unique NFTs based on their performance in the arena. Players can earn both basic and legendary NFTs depending on their win/loss streaks.

## NFT Types

### Winner NFTs
1. **ARES Warrior** (Common)
   - Awarded after each win
   - Symbol: 🥷
   - Color: Green

2. **ZEUS Almighty** (Legendary)
   - Awarded for completing a 20-game winning streak
   - Symbol: ⚡
   - Color: Yellow
   - Special animation effect

### Loser NFTs
1. **Defeated Slave** (Common)
   - Awarded after each loss
   - Symbol: 🧍
   - Color: Red

2. **BOOGIEMAN Terror** (Legendary)
   - Awarded for completing a 20-game losing streak
   - Symbol: 👻
   - Color: Purple
   - Special animation effect

## Reward Rules

### Basic Rewards
- Players receive an **ARES Warrior** NFT after each win
- Players receive a **Defeated Slave** NFT after each loss

### Legendary Rewards
- Players who achieve a 20-game winning streak automatically receive a **ZEUS Almighty** NFT
- Players who achieve a 20-game losing streak automatically receive a **BOOGIEMAN Terror** NFT
- After receiving a legendary NFT, the corresponding streak is reset to 0

## Streak Tracking

The system tracks both win and loss streaks separately:
- Win streak: Consecutive wins without any losses
- Loss streak: Consecutive losses without any wins
- A win resets the loss streak to 0
- A loss resets the win streak to 0

## Viewing NFT Collection

Players can view all their earned NFTs by navigating to the "My NFT Collection" page. The collection page displays:
- All earned NFTs in a grid view
- Filtering options by NFT type
- Player statistics (total NFTs, wins, losses, legendary NFTs)
- Current streak indicators
- Progress toward legendary rewards (shows when streak reaches 15+ games)

## Integration with Game Logic

The NFT service is automatically called after each game result:
1. When a player wins or loses a match
2. The service determines the appropriate NFT to award
3. The NFT is added to the player's collection
4. Streaks are updated accordingly
5. If a legendary threshold is reached, the special NFT is awarded

## Technical Implementation

### NFT Service
The `nftService` handles all NFT-related logic:
- Tracking player streaks
- Awarding appropriate NFTs
- Managing player collections
- Calculating player statistics

### Data Storage
- NFT data is stored in memory for demonstration purposes
- In a production environment, this would be stored on-chain or in a database
- Player streaks are persisted per session

### UI Components
- `NFTCollection.tsx` displays the player's NFT collection
- Visual distinction between winner and loser NFTs
- Special styling for legendary NFTs
- Responsive grid layout for all device sizes