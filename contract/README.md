# ⚔️ Coin Coliseum - Solana Meme Coin Battle Arena

A fully on-chain Solana game where players battle their favorite meme coins in epic best-of-3 duels with real stakes!

## 🎯 Features

- **Best-of-3 Battles**: Strategic round-based gameplay
- **Real Stakes**: Escrow USDC/SOL with automatic payouts to winners
- **Meme Coin Combat**: Battle with BONK, WIF, PEPE, and more
- **Leaderboards**: Track top gladiators and strongest coins
- **Social Sharing**: Auto-generate viral battle tweets
- **Fully On-Chain**: All battles and payouts handled by Anchor smart contracts

## 🛠️ Tech Stack

- **Smart Contract**: Anchor Framework (Rust)
- **Frontend**: React + TypeScript + Tailwind CSS
- **Wallet**: Solana Wallet Adapter
- **Blockchain**: Solana (Devnet/Mainnet)

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- Rust & Anchor CLI
- Solana CLI
- Phantom/Solflare wallet

### Setup

1. **Clone & Install**
```bash
git clone <repo>
cd coin_coliseum

# Install Anchor dependencies
anchor build

# Install frontend dependencies
cd app
npm install
```

2. **Deploy Smart Contract**
```bash
# Generate new keypair (or use existing)
solana-keygen new

# Deploy to devnet
anchor deploy --provider.cluster devnet
```

3. **Start Frontend**
```bash
cd app
npm start
```

4. **Connect Wallet & Battle!**
- Open http://localhost:3000
- Connect your Solana wallet
- Create or join battles
- Fight for glory and prizes!

## 🏗️ Project Structure

```
coin_coliseum/
├── programs/coin_coliseum/src/
│   └── lib.rs                 # Anchor smart contract
├── app/src/
│   ├── components/
│   │   ├── Landing.tsx        # Home page with battle creation
│   │   ├── Arena.tsx          # Battle arena with animations
│   │   ├── Results.tsx        # Victory screen & sharing
│   │   └── Leaderboard.tsx    # Stats & rankings
│   └── App.tsx                # Main app with wallet providers
├── Anchor.toml                # Anchor configuration
└── README.md
```

## 🎮 How to Play

1. **Connect Wallet**: Use Phantom or Solflare
2. **Create Battle**: Choose your meme coin + stake amount
3. **Wait for Opponent**: Or join existing battles
4. **Fight Rounds**: Best-of-3 automatic battles
5. **Claim Victory**: Winner takes all stakes
6. **Share Glory**: Tweet your victories!

## 🏆 Battle Mechanics

- **Round System**: First to win 2 out of 3 rounds wins
- **RNG**: Uses Solana blockhash for fair randomness
- **Escrow**: Stakes held in program-controlled treasury
- **Instant Payouts**: Automatic transfer to winner

## 🔧 Smart Contract Functions

- `create_battle()`: Initialize new battle with stake
- `join_battle()`: Second player joins with matching stake
- `play_round()`: Execute battle round with RNG
- `finalize_battle()`: Transfer winnings to champion

## 🎨 Frontend Features

- **Responsive Design**: Works on desktop & mobile
- **Battle Animations**: Shake effects and coin battles
- **Real-time Updates**: Live battle status
- **Social Integration**: One-click Twitter sharing
- **Wallet Integration**: Seamless Solana wallet connection

## 🚀 Deployment

### Devnet Testing
```bash
anchor deploy --provider.cluster devnet
```

### Mainnet Production
```bash
anchor deploy --provider.cluster mainnet-beta
```

### Host on dev.fun
1. Build frontend: `npm run build`
2. Upload build folder to dev.fun
3. Configure domain & SSL

## 🎯 Roadmap

- ✅ Core battle system
- ✅ Best-of-3 rounds
- ✅ Stake escrow & payouts
- ✅ Frontend UI/UX
- 🔄 NFT rewards (Champion/Tombstone badges)
- 🔄 Spectator betting pools
- 🔄 Tournament brackets
- 🔄 Coin-specific battle animations

## 🏅 Built for dev.fun On-Chain App Jam

This project was built for the dev.fun hackathon, showcasing:
- Fully on-chain gameplay
- Real economic incentives
- Viral social mechanics
- Solana ecosystem integration

## 📜 License

MIT License - Battle on! ⚔️