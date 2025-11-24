import { Connection, PublicKey, Transaction, SystemProgram, TransactionInstruction } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createAssociatedTokenAccountInstruction, getAccount, Account, getMint } from '@solana/spl-token';
import { WalletContextState } from '@solana/wallet-adapter-react';

/**
 * Check if an associated token account exists
 * @param connection Solana connection
 * @param tokenAccount Associated token account address
 * @returns Boolean indicating if account exists
 */
export const doesTokenAccountExist = async (
  connection: Connection,
  tokenAccount: PublicKey
): Promise<boolean> => {
  try {
    await getAccount(connection, tokenAccount);
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Get or create associated token account
 * @param connection Solana connection
 * @param wallet Wallet context
 * @param mintAddress Token mint address
 * @returns Associated token account address
 */
export const getOrCreateAssociatedTokenAccount = async (
  connection: Connection,
  wallet: WalletContextState,
  mintAddress: string
): Promise<PublicKey> => {
  if (!wallet.publicKey) {
    throw new Error('Wallet not connected');
  }
  
  const mintPublicKey = new PublicKey(mintAddress);
  
  // Get associated token account address
  const associatedTokenAddress = await getAssociatedTokenAddress(
    TOKEN_PROGRAM_ID,
    wallet.publicKey,
    mintPublicKey
  );
  
  // Check if account exists
  const accountExists = await doesTokenAccountExist(connection, associatedTokenAddress);
  
  if (!accountExists) {
    // Create account if it doesn't exist
    const transaction = new Transaction().add(
      createAssociatedTokenAccountInstruction(
        ASSOCIATED_TOKEN_PROGRAM_ID,
        TOKEN_PROGRAM_ID,
        mintPublicKey,
        associatedTokenAddress,
        wallet.publicKey,
        wallet.publicKey
      )
    );
    
    // Get recent blockhash
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = wallet.publicKey;
    
    if (!wallet.signTransaction) {
      throw new Error('Wallet does not support transaction signing');
    }
    
    // Sign and send transaction
    const signedTransaction = await wallet.signTransaction(transaction);
    const signature = await connection.sendRawTransaction(signedTransaction.serialize());
    
    // Confirm transaction
    await connection.confirmTransaction(signature, 'confirmed');
  }
  
  return associatedTokenAddress;
};

/**
 * Get token balance for a wallet
 * @param connection Solana connection
 * @param walletOwner Wallet public key
 * @param mintAddress Token mint address
 * @param decimals Number of token decimals
 * @returns Token balance in whole units
 */
export const getTokenBalance = async (
  connection: Connection,
  walletOwner: PublicKey,
  mintAddress: string,
  decimals: number = 9
): Promise<number> => {
  try {
    const mintPublicKey = new PublicKey(mintAddress);
    
    // Get associated token account address
    const associatedTokenAddress = await getAssociatedTokenAddress(
      TOKEN_PROGRAM_ID,
      walletOwner,
      mintPublicKey
    );
    
    // Check if account exists
    const accountExists = await doesTokenAccountExist(connection, associatedTokenAddress);
    
    if (!accountExists) {
      return 0;
    }
    
    // Get account info
    const accountInfo = await getAccount(connection, associatedTokenAddress);
    
    // Convert to whole units
    return Number(accountInfo.amount) / Math.pow(10, decimals);
  } catch (error) {
    console.error('Error fetching token balance:', error);
    return 0;
  }
};

/**
 * Create token transfer instruction
 * @param connection Solana connection
 * @param wallet Wallet context
 * @param mintAddress Token mint address
 * @param recipient Recipient wallet address
 * @param amount Amount to transfer (in whole units)
 * @param decimals Number of token decimals
 * @returns Transaction with transfer instruction
 */
export const createTokenTransferTransaction = async (
  connection: Connection,
  wallet: WalletContextState,
  mintAddress: string,
  recipient: string,
  amount: number,
  decimals: number = 9
): Promise<Transaction> => {
  if (!wallet.publicKey || !wallet.signTransaction) {
    throw new Error('Wallet not connected');
  }
  
  const mintPublicKey = new PublicKey(mintAddress);
  const recipientPublicKey = new PublicKey(recipient);
  
  // Get sender's associated token account
  const senderTokenAccount = await getAssociatedTokenAddress(
    TOKEN_PROGRAM_ID,
    wallet.publicKey,
    mintPublicKey
  );
  
  // Get recipient's associated token account
  const recipientTokenAccount = await getAssociatedTokenAddress(
    TOKEN_PROGRAM_ID,
    recipientPublicKey,
    mintPublicKey
  );
  
  // Check if recipient account exists, create if not
  let instructions: TransactionInstruction[] = [];
  
  const recipientAccountExists = await doesTokenAccountExist(connection, recipientTokenAccount);
  if (!recipientAccountExists) {
    // Add instruction to create recipient's associated token account
    instructions.push(
      createAssociatedTokenAccountInstruction(
        ASSOCIATED_TOKEN_PROGRAM_ID,
        TOKEN_PROGRAM_ID,
        mintPublicKey,
        recipientTokenAccount,
        recipientPublicKey,
        wallet.publicKey
      )
    );
  }
  
  // Convert amount to smallest unit
  const amountInSmallestUnit = BigInt(Math.floor(amount * Math.pow(10, decimals)));
  
  // Import createTransferInstruction dynamically to avoid import issues
  const { createTransferInstruction } = await import('@solana/spl-token');
  
  // Create transfer instruction
  const transferInstruction = createTransferInstruction(
    senderTokenAccount,
    recipientTokenAccount,
    wallet.publicKey,
    amountInSmallestUnit
  );
  
  instructions.push(transferInstruction);
  
  // Create transaction
  const transaction = new Transaction().add(...instructions);
  
  const { blockhash } = await connection.getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;
  
  return transaction;
};

/**
 * Escrow tokens for a match
 * @param connection Solana connection
 * @param wallet Wallet context
 * @param mintAddress Token mint address
 * @param amount Amount to escrow (in whole units)
 * @param decimals Number of token decimals
 * @param escrowAccount Escrow account address (PDA)
 * @returns Transaction with escrow instruction
 */
export const createEscrowTransaction = async (
  connection: Connection,
  wallet: WalletContextState,
  mintAddress: string,
  amount: number,
  decimals: number = 9,
  escrowAccount: PublicKey
): Promise<Transaction> => {
  if (!wallet.publicKey || !wallet.signTransaction) {
    throw new Error('Wallet not connected');
  }
  
  const mintPublicKey = new PublicKey(mintAddress);
  
  // Get sender's associated token account
  const senderTokenAccount = await getAssociatedTokenAddress(
    TOKEN_PROGRAM_ID,
    wallet.publicKey,
    mintPublicKey
  );
  
  // Convert amount to smallest unit
  const amountInSmallestUnit = BigInt(Math.floor(amount * Math.pow(10, decimals)));
  
  // Import createTransferInstruction dynamically to avoid import issues
  const { createTransferInstruction } = await import('@solana/spl-token');
  
  // Create escrow instruction (transfer to escrow account)
  const escrowInstruction = createTransferInstruction(
    senderTokenAccount,
    escrowAccount,
    wallet.publicKey,
    amountInSmallestUnit
  );
  
  // Create transaction
  const transaction = new Transaction().add(escrowInstruction);
  
  const { blockhash } = await connection.getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;
  
  return transaction;
};

/**
 * Release escrowed tokens to winner
 * @param connection Solana connection
 * @param wallet Wallet context (program authority)
 * @param mintAddress Token mint address
 * @param winner Winner wallet address
 * @param amount Amount to release (in whole units)
 * @param decimals Number of token decimals
 * @param escrowAccount Escrow account address (PDA)
 * @returns Transaction with release instruction
 */
export const createReleaseEscrowTransaction = async (
  connection: Connection,
  wallet: WalletContextState,
  mintAddress: string,
  winner: string,
  amount: number,
  decimals: number = 9,
  escrowAccount: PublicKey
): Promise<Transaction> => {
  if (!wallet.publicKey || !wallet.signTransaction) {
    throw new Error('Wallet not connected');
  }
  
  const mintPublicKey = new PublicKey(mintAddress);
  const winnerPublicKey = new PublicKey(winner);
  
  // Get winner's associated token account
  const winnerTokenAccount = await getAssociatedTokenAddress(
    TOKEN_PROGRAM_ID,
    winnerPublicKey,
    mintPublicKey
  );
  
  // Check if winner account exists, create if not
  let instructions: TransactionInstruction[] = [];
  
  const winnerAccountExists = await doesTokenAccountExist(connection, winnerTokenAccount);
  if (!winnerAccountExists) {
    // Add instruction to create winner's associated token account
    instructions.push(
      createAssociatedTokenAccountInstruction(
        ASSOCIATED_TOKEN_PROGRAM_ID,
        TOKEN_PROGRAM_ID,
        mintPublicKey,
        winnerTokenAccount,
        winnerPublicKey,
        wallet.publicKey
      )
    );
  }
  
  // Convert amount to smallest unit
  const amountInSmallestUnit = BigInt(Math.floor(amount * Math.pow(10, decimals)));
  
  // Import createTransferInstruction dynamically to avoid import issues
  const { createTransferInstruction } = await import('@solana/spl-token');
  
  // Create release instruction (transfer from escrow to winner)
  const releaseInstruction = createTransferInstruction(
    escrowAccount,
    winnerTokenAccount,
    wallet.publicKey, // Authority (should be program)
    amountInSmallestUnit
  );
  
  instructions.push(releaseInstruction);
  
  // Create transaction
  const transaction = new Transaction().add(...instructions);
  
  const { blockhash } = await connection.getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;
  
  return transaction;
};