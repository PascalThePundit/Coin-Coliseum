# Coin Coliseum Development & Testing Guide

## Overview
This guide provides instructions for setting up and testing the Coin Coliseum application using Solana Devnet.

## Prerequisites
- Node.js (v16 or higher)
- Solana CLI tools
- A Solana wallet (Phantom, Solflare, etc.)

## Setup Instructions

### 1. Environment Configuration
The application is configured to use Solana Devnet by default. All necessary configuration is stored in the `.env` file:

```
REACT_APP_SOLANA_RPC_ENDPOINT=https://api.devnet.solana.com
REACT_APP_SOLANA_NETWORK=devnet
REACT_APP_TOKEN_MINT_ADDRESS=6XBqAX7uDzbpGAdF5BmsWHMPGSajjfRjMFtJAqkVYtEe
REACT_APP_TOKEN_DECIMALS=9
REACT_APP_TOKEN_SYMBOL=TEST
REACT_APP_PROGRAM_ID=11111111111111111111111111111112
```

### 2. Token Mint Information
- **Token Name**: MY_TEST_TOKEN (TEST)
- **Mint Address**: 6XBqAX7uDzbpGAdF5BmsWHMPGSajjfRjMFtJAqkVYtEe
- **Decimals**: 9
- **Initial Supply**: 1,000,000 TEST tokens

## Getting TEST Tokens (Faucet)

### For Developers
Run the faucet script to distribute TEST tokens to any wallet:

```bash
cd scripts
node faucet.js <recipient_wallet_address>
```

Example:
```bash
node faucet.js 8vq4D2h4Kq8A3q4S8t9D2h4Kq8A3q4S8t9D2h4Kq8A3
```

This will:
1. Airdrop 0.5 SOL to the recipient wallet (if balance is low)
2. Create an associated token account for TEST tokens
3. Transfer 100 TEST tokens to the recipient

### For Testers
Contact the development team with your wallet address to receive TEST tokens.

## Airdropping SOL for Transaction Fees
Testers can airdrop SOL to their wallets using the Solana CLI:

```bash
solana airdrop 1 <your_wallet_address> --url devnet
```

Example:
```bash
solana airdrop 1 8vq4D2h4Kq8A3q4S8t9D2h4Kq8A3q4S8t9D2h4Kq8A3 --url devnet
```

## Running the Application

### Development Mode
```bash
npm start
```

### Building for Production
```bash
npm run build
```

## Mock Match Simulation
To test the application logic without deploying to Devnet, run the mock simulation script:

```bash
cd scripts
node mock-match-simulator.js
```

This will simulate:
- Tournament creation with multiple players
- Match results with random winners
- Token staking and payout calculations

## Smart Contract Development

### Building the Contract
```bash
cd contract
anchor build
```

### Deploying to Devnet
```bash
cd contract
anchor deploy --provider.cluster devnet
```

### Running Tests
```bash
cd contract
anchor test
```

## Token Integration

### Wallet Connection
The application automatically fetches and displays TEST token balances when a wallet is connected.

### Staking
When creating tournaments or joining matches, users can stake TEST tokens which are held in escrow until the match/tournament is completed.

### Payouts
Winners receive their staked tokens plus any additional winnings from defeated opponents.

## Troubleshooting

### Common Issues
1. **Insufficient SOL for transaction fees**: Use `solana airdrop 1 <wallet_address> --url devnet`
2. **Insufficient TEST tokens**: Contact the team for faucet distribution
3. **Connection errors**: Verify the RPC endpoint in `.env` file

### Wallet Setup
1. Install Phantom or Solflare browser extension
2. Create a new wallet or import an existing one
3. Switch to Devnet network in wallet settings

## Security Notes
- The mint authority secret key is stored in the `.env` file for development purposes only
- In production, this key should be stored securely and never committed to version control
- Never share your wallet private keys or mnemonic phrases

## Support
For issues or questions, contact the development team or open an issue on the repository.