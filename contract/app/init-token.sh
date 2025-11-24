#!/bin/bash

# Script to initialize SPL token for Coin Coliseum

# Check if Solana CLI is installed
if ! command -v solana &> /dev/null
then
    echo "Solana CLI could not be found. Please install it first:"
    echo "sh -c \"$(curl -sSfL https://release.solana.com/stable/install)\""
    exit 1
fi

# Check if spl-token CLI is installed
if ! command -v spl-token &> /dev/null
then
    echo "spl-token CLI could not be found. Please install it with:"
    echo "solana-install init v1.18.18"
    exit 1
fi

# Set Solana to use devnet
echo "Setting Solana to use devnet..."
solana config set --url devnet

# Check wallet balance
echo "Checking wallet balance..."
solana balance

# Airdrop SOL if needed (up to 3 times)
echo "Airdropping SOL for gas fees..."
solana airdrop 1 || solana airdrop 1 || solana airdrop 1

# Create a new token mint
echo "Creating new token mint..."
TOKEN_MINT=$(spl-token create-token | grep "Creating token" | awk '{print $3}')
echo "New token mint created: $TOKEN_MINT"

# Create associated token account
echo "Creating associated token account..."
TOKEN_ACCOUNT=$(spl-token create-account $TOKEN_MINT | grep "Creating account" | awk '{print $3}')
echo "New token account created: $TOKEN_ACCOUNT"

# Mint initial supply (1,000,000 tokens)
echo "Minting 1,000,000 tokens..."
spl-token mint $TOKEN_MINT 1000000 $TOKEN_ACCOUNT

# Check balance
echo "Checking token balance..."
spl-token balance $TOKEN_MINT

# Save mint address to .env file
echo "Saving mint address to .env file..."
echo "REACT_APP_TOKEN_MINT_ADDRESS=$TOKEN_MINT" > .env.local
echo "REACT_APP_TOKEN_SYMBOL=TEST" >> .env.local
echo "REACT_APP_TOKEN_NAME=Test Token" >> .env.local
echo "REACT_APP_MIN_STAKE_AMOUNT=0.1" >> .env.local

echo "Token setup complete!"
echo "Token mint address: $TOKEN_MINT"
echo "Added to .env.local file"
echo "You can now use this token in your Coin Coliseum app"