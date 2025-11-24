require('dotenv').config();
const web3 = require('@solana/web3.js');
const splToken = require('@solana/spl-token');

async function faucet() {
  try {
    // Connect to Devnet
    const connection = new web3.Connection(web3.clusterApiUrl('devnet'), 'confirmed');
    
    // Load mint authority from .env
    const secretKeyArray = JSON.parse(process.env.MINT_SECRET_KEY);
    const mintAuthority = web3.Keypair.fromSecretKey(new Uint8Array(secretKeyArray));
    
    // Get mint address from .env
    const mint = new web3.PublicKey(process.env.TOKEN_MINT_ADDRESS);
    
    // Get recipient address from command line argument
    const recipientAddress = process.argv[2];
    if (!recipientAddress) {
      console.log('Usage: node faucet.js <recipient_wallet_address>');
      process.exit(1);
    }
    
    const recipientPubkey = new web3.PublicKey(recipientAddress);
    
    // Airdrop SOL to recipient for transaction fees if needed
    console.log('Checking recipient SOL balance...');
    const recipientSOLBalance = await connection.getBalance(recipientPubkey);
    console.log('Recipient SOL balance:', recipientSOLBalance / web3.LAMPORTS_PER_SOL, 'SOL');
    
    if (recipientSOLBalance < 0.1 * web3.LAMPORTS_PER_SOL) {
      console.log('Airdropping SOL to recipient for transaction fees...');
      const airdropSignature = await connection.requestAirdrop(
        recipientPubkey,
        0.5 * web3.LAMPORTS_PER_SOL // 0.5 SOL
      );
      await connection.confirmTransaction(airdropSignature);
      console.log('Airdrop confirmed');
    }
    
    // Create associated token account for recipient if it doesn't exist
    console.log('Creating associated token account for recipient...');
    const recipientTokenAccount = await splToken.getAssociatedTokenAddress(
      mint,
      recipientPubkey
    );
    
    // Check if account exists
    let accountInfo;
    try {
      accountInfo = await connection.getAccountInfo(recipientTokenAccount);
    } catch (error) {
      // Account doesn't exist, create it
      console.log('Token account does not exist, creating...');
      const createAccountInstruction = splToken.createAssociatedTokenAccountInstruction(
        mintAuthority.publicKey, // payer
        recipientTokenAccount, // associated token account
        recipientPubkey, // owner
        mint // mint
      );
      
      const transaction = new web3.Transaction().add(createAccountInstruction);
      const signature = await web3.sendAndConfirmTransaction(
        connection,
        transaction,
        [mintAuthority]
      );
      console.log('Token account created:', signature);
    }
    
    // Transfer tokens to recipient
    console.log('Transferring 100 TEST tokens to recipient...');
    const transferInstruction = splToken.createTransferInstruction(
      await splToken.getAssociatedTokenAddress(mint, mintAuthority.publicKey), // from
      recipientTokenAccount, // to
      mintAuthority.publicKey, // authority
      100 * 10**9 // 100 tokens (9 decimals)
    );
    
    const transaction = new web3.Transaction().add(transferInstruction);
    const signature = await web3.sendAndConfirmTransaction(
      connection,
      transaction,
      [mintAuthority]
    );
    
    console.log('Tokens transferred successfully!');
    console.log('Transaction signature:', signature);
    
    // Check recipient balance
    const balance = await connection.getTokenAccountBalance(recipientTokenAccount);
    console.log('Recipient token balance:', balance.value.uiAmount, 'TEST');
    
  } catch (error) {
    console.error('Error:', error);
  }
}

faucet();