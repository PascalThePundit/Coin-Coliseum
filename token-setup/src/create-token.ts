import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  clusterApiUrl,
} from '@solana/web3.js';
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  getMint,
} from '@solana/spl-token';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function createToken() {
  try {
    // Connect to devnet
    const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');
    console.log('Connected to devnet');

    // Generate a new wallet keypair or load existing one
    let payer: Keypair;
    
    // Check if wallet exists
    const walletPath = path.join(__dirname, 'wallet.json');
    if (fs.existsSync(walletPath)) {
      // Load existing wallet
      const walletData = JSON.parse(fs.readFileSync(walletPath, 'utf8'));
      payer = Keypair.fromSecretKey(new Uint8Array(walletData));
      console.log('Loaded existing wallet:', payer.publicKey.toBase58());
    } else {
      // Generate new wallet
      payer = Keypair.generate();
      // Save wallet to file
      fs.writeFileSync(walletPath, JSON.stringify(Array.from(payer.secretKey)));
      console.log('Generated new wallet:', payer.publicKey.toBase58());
      console.log('Wallet saved to:', walletPath);
    }

    // Airdrop SOL to the wallet if needed
    const balance = await connection.getBalance(payer.publicKey);
    console.log('Wallet balance:', balance / LAMPORTS_PER_SOL, 'SOL');
    
    if (balance < 1 * LAMPORTS_PER_SOL) {
      console.log('Requesting airdrop of 1 SOL...');
      const airdropSignature = await connection.requestAirdrop(
        payer.publicKey,
        1 * LAMPORTS_PER_SOL
      );
      
      const latestBlockHash = await connection.getLatestBlockhash();
      await connection.confirmTransaction({
        blockhash: latestBlockHash.blockhash,
        lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
        signature: airdropSignature,
      });
      
      console.log('Airdrop confirmed');
    }

    // Create new token mint
    console.log('Creating new token mint...');
    const mint = await createMint(
      connection,
      payer,
      payer.publicKey,
      null,
      9 // decimals
    );
    
    console.log('Token mint created:', mint.toBase58());
    
    // Create associated token account for the wallet
    console.log('Creating associated token account...');
    const tokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      payer,
      mint,
      payer.publicKey
    );
    
    console.log('Associated token account created:', tokenAccount.address.toBase58());
    
    // Mint initial supply to the wallet
    const amount = 1_000_000 * 10 ** 9; // 1,000,000 tokens with 9 decimals
    console.log('Minting', amount / 10 ** 9, 'tokens to wallet...');
    const mintSignature = await mintTo(
      connection,
      payer,
      mint,
      tokenAccount.address,
      payer,
      amount
    );
    
    console.log('Mint transaction signature:', mintSignature);
    
    // Verify the mint
    const mintInfo = await getMint(connection, mint);
    console.log('Mint supply:', Number(mintInfo.supply) / 10 ** mintInfo.decimals);
    
    // Save mint address to .env file
    const envPath = path.join(__dirname, '..', '.env');
    const envContent = `TOKEN_MINT_ADDRESS=${mint.toBase58()}\n`;
    fs.writeFileSync(envPath, envContent);
    console.log('Mint address saved to .env file');
    
    console.log('\nToken setup completed successfully!');
    console.log('Token Mint Address:', mint.toBase58());
    console.log('Wallet Address:', payer.publicKey.toBase58());
    console.log('Token Balance:', amount / 10 ** 9);
    
  } catch (error) {
    console.error('Error creating token:', error);
  }
}

createToken();