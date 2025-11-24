# Free Play Mode Documentation

## Overview
The Free Play mode allows users to play against AI opponents without staking any tokens. All game results are stored off-chain in Firebase for tracking purposes.

## Features

### No Staking Required
- Play Rock Paper Scissors or Luck Arena games without any token requirements
- No financial risk - purely for entertainment and practice
- Perfect for new users to learn the game mechanics

### AI Opponents
Four different AI opponents with varying difficulty levels:
1. **Random** (Easy) - Makes completely random moves
2. **Strategic** (Medium) - Uses basic pattern recognition and counter-strategies
3. **Master** (Hard) - Advanced pattern detection and adaptive play
4. **Legend** (Expert) - Near-perfect play with sophisticated algorithms

### Off-Chain Storage
- Game results stored in Firebase Firestore
- No tokens locked or transferred during gameplay
- Results include:
  - Game mode (Skill or Luck)
  - AI opponent difficulty
  - Final scores
  - Winner
  - Rounds played

### Game Modes

#### Rock Paper Scissors (Skill Mode)
- First to 3 wins
- Health-based system (3 lives each)
- Commit-reveal strategy gameplay
- SUDDEN DEATH tiebreaker if needed

#### Luck Arena
- Best-of-10 dice rolling game
- Each round players roll virtual dice
- Higher roll wins the round
- SUDDEN DEATH tiebreaker if scores are tied after 10 rounds

## Technical Implementation

### Components
1. `FreePlayPage.tsx` - Main page with mode and opponent selection
2. `FreePlaySkillArena.tsx` - Rock Paper Scissors implementation
3. `FreePlayLuckArena.tsx` - Dice rolling game implementation

### Services
1. `firebase.ts` - Firebase integration for off-chain storage
2. AI logic implemented directly in each arena component

### Data Storage
Game results are stored in Firestore with the following structure:
```typescript
interface GameResult {
  playerId: string;
  playerName: string;
  gameMode: 'skill' | 'luck';
  aiOpponent: string;
  playerScore: number;
  aiScore: number;
  winner: 'player' | 'ai';
  timestamp: Timestamp;
  roundsPlayed: number;
}
```

### AI Strategies

#### Skill Mode (RPS)
- **Random**: Truly random move selection
- **Strategic**: Counts player move frequency and counters most played move
- **Master**: Looks for 1-move patterns and predicts next move
- **Legend**: Analyzes 2-move patterns for advanced prediction

#### Luck Mode (Dice)
- **Random**: Standard random dice rolls
- **Strategic**: Slightly weighted rolls when behind in late game
- **Master**: Better odds in close games during final rounds
- **Legend**: Calculates minimum needed rolls and weights probabilities

## User Experience
- Clean, intuitive interface similar to staked gameplay
- No wallet connection required
- Persistent player ID using localStorage
- Detailed game statistics and history tracking
- Victory/defeat animations and sound effects
- Responsive design for all device sizes

## Privacy
- Anonymous player IDs generated for tracking
- No personal information collected
- Results stored for gameplay analytics only
- Players can opt-out by clearing browser storage