import { Connection, PublicKey, Transaction } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createAssociatedTokenAccountInstruction, getAccount } from '@solana/spl-token';
import { WalletContextState } from '@solana/wallet-adapter-react';

/**
 * Get or create associated token account for a wallet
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
  if (!wallet.publicKey) throw new Error('Wallet not connected');
  
  const mintPublicKey = new PublicKey(mintAddress);
  
  // Get the associated token account address
  const associatedTokenAddress = await getAssociatedTokenAddress(
    TOKEN_PROGRAM_ID,
    wallet.publicKey,
    mintPublicKey
  );
  
  try {
    // Check if the account exists
    await getAccount(connection, associatedTokenAddress);
  } catch (error) {
    // If it doesn't exist, create it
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
    
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = wallet.publicKey;
    
    if (wallet.signTransaction) {
      const signedTransaction = await wallet.signTransaction(transaction);
      const signature = await connection.sendRawTransaction(signedTransaction.serialize());
      await connection.confirmTransaction(signature);
    }
  }
  
  return associatedTokenAddress;
};

/**
 * Transfer tokens between wallets
 * @param connection Solana connection
 * @param wallet Wallet context
 * @param mintAddress Token mint address
 * @param recipient Recipient wallet address
 * @param amount Amount to transfer (in token units, not lamports)
 * @param decimals Number of decimals for the token
 * @returns Transaction signature
 */
export const transferTokens = async (
  connection: Connection,
  wallet: WalletContextState,
  mintAddress: string,
  recipient: string,
  amount: number,
  decimals: number = 9
): Promise<string> => {
  if (!wallet.publicKey || !wallet.signTransaction) {
    throw new Error('Wallet not connected');
  }
  
  // Import createTransferInstruction dynamically to avoid import issues
  const { createTransferInstruction } = await import('@solana/spl-token');
  
  const mintPublicKey = new PublicKey(mintAddress);
  const recipientPublicKey = new PublicKey(recipient);
  
  // Get sender's associated token account
  const senderTokenAccount = await getOrCreateAssociatedTokenAccount(connection, wallet, mintAddress);
  
  // Get or create recipient's associated token account
  const recipientTokenAccount = await getOrCreateAssociatedTokenAccount(connection, 
    { ...wallet, publicKey: recipientPublicKey } as WalletContextState, 
    mintAddress
  );
  
  // Create transfer instruction
  const transferInstruction = createTransferInstruction(
    senderTokenAccount,
    recipientTokenAccount,
    wallet.publicKey,
    BigInt(Math.floor(amount * Math.pow(10, decimals))) // Convert to smallest unit
  );
  
  // Create transaction
  const transaction = new Transaction().add(transferInstruction);
  
  const { blockhash } = await connection.getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;
  
  // Sign and send transaction
  const signedTransaction = await wallet.signTransaction(transaction);
  const signature = await connection.sendRawTransaction(signedTransaction.serialize());
  
  // Confirm transaction
  await connection.confirmTransaction(signature);
  
  return signature;
};

/**
 * Escrow tokens for a match
 * @param connection Solana connection
 * @param wallet Wallet context
 * @param mintAddress Token mint address
 * @param amount Amount to escrow
 * @param decimals Number of decimals for the token
 * @returns Transaction signature
 */
export const escrowTokens = async (
  connection: Connection,
  wallet: WalletContextState,
  mintAddress: string,
  amount: number,
  decimals: number = 9
): Promise<string> => {
  // For now, we'll just transfer tokens to a temporary account
  // In a real implementation, you would use a program-derived address for escrow
  return transferTokens(connection, wallet, mintAddress, 
    '11111111111111111111111111111111', // Temporary escrow account (should be PDA)
    amount, decimals);
};

/**
 * Release escrowed tokens to winner
 * @param connection Solana connection
 * @param wallet Wallet context (should be program authority)
 * @param mintAddress Token mint address
 * @param winner Winner wallet address
 * @param amount Amount to release
 * @param decimals Number of decimals for the token
 * @returns Transaction signature
 */
export const releaseEscrowTokens = async (
  connection: Connection,
  wallet: WalletContextState,
  mintAddress: string,
  winner: string,
  amount: number,
  decimals: number = 9
): Promise<string> => {
  // For now, we'll just transfer tokens from temporary account
  // In a real implementation, the program would handle this
  return transferTokens(connection, 
    { ...wallet, publicKey: new PublicKey('11111111111111111111111111111111') } as WalletContextState,
    mintAddress, winner, amount, decimals);
};