require('dotenv').config();
const web3 = require('@solana/web3.js');
const splToken = require('@solana/spl-token');

async function mintTestToken() {
  try {
    // Connect to Devnet
    const connection = new web3.Connection(web3.clusterApiUrl('devnet'), 'confirmed');
    
    // Generate a new keypair for the mint authority
    const mintAuthority = web3.Keypair.generate();
    
    // Airdrop SOL to the mint authority for transaction fees
    console.log('Airdropping SOL to mint authority...');
    const airdropSignature = await connection.requestAirdrop(
      mintAuthority.publicKey,
      1 * web3.LAMPORTS_PER_SOL // 1 SOL
    );
    
    await connection.confirmTransaction(airdropSignature);
    console.log('Airdrop confirmed');
    
    // Create the token mint
    console.log('Creating token mint...');
    const mint = await splToken.createMint(
      connection,
      mintAuthority, // payer
      mintAuthority.publicKey, // mint authority
      mintAuthority.publicKey, // freeze authority
      9 // decimals
    );
    
    console.log('Token mint created successfully!');
    console.log('Mint Address:', mint.toBase58());
    console.log('Mint Authority:', mintAuthority.publicKey.toBase58());
    
    // Save to .env file
    const fs = require('fs');
    const envContent = `# Solana Configuration
SOLANA_RPC_ENDPOINT=https://api.devnet.solana.com
SOLANA_NETWORK=devnet

# Token Configuration
TOKEN_MINT_ADDRESS=${mint.toBase58()}
TOKEN_DECIMALS=9
TOKEN_SYMBOL=TEST

# Program Configuration
PROGRAM_ID=11111111111111111111111111111112

# Mint Authority (KEEP THIS SECRET!)
MINT_SECRET_KEY=[${Array.from(mintAuthority.secretKey)}]
`;
    
    fs.writeFileSync('../.env', envContent);
    console.log('.env file updated with mint address');
    
    // Create a token account for the mint authority
    console.log('Creating token account for mint authority...');
    const tokenAccount = await splToken.createAssociatedTokenAccount(
      connection,
      mintAuthority, // payer
      mint, // mint
      mintAuthority.publicKey // owner
    );
    
    // Mint some tokens to the authority
    console.log('Minting tokens to authority account...');
    await splToken.mintTo(
      connection,
      mintAuthority, // payer
      mint, // mint
      tokenAccount, // destination
      mintAuthority, // authority
      1000000000000 // 1,000,000 tokens (9 decimals)
    );
    
    console.log('Tokens minted successfully!');
    console.log('Token Account:', tokenAccount.toBase58());
    console.log('Balance:', await connection.getTokenAccountBalance(tokenAccount));
    
  } catch (error) {
    console.error('Error:', error);
  }
}

mintTestToken();