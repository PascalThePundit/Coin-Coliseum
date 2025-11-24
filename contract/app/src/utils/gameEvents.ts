import { PublicKey, Transaction } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createAssociatedTokenAccountInstruction } from '@solana/spl-token';
import { useToken } from '../hooks/useToken';
import * as tokenService from '../services/tokenService';

// Platform fee configuration (5%)
const PLATFORM_FEE_PERCENTAGE = 0.05;
// Platform admin wallet address (configurable)
const PLATFORM_ADMIN_WALLET = process.env.REACT_APP_PLATFORM_ADMIN_WALLET || '11111111111111111111111111111111';
const TOKEN_MINT_ADDRESS = process.env.REACT_APP_TOKEN_MINT_ADDRESS || '';
const TOKEN_DECIMALS = 9;
export interface GameEvent {
  type: string;
  timestamp: number;
  data: any;
}

export interface PointEvent extends GameEvent {
  type: 'point';
  data: {
    objectType: 'fruit' | 'bomb';
    x: number;
    y: number;
  };
}

export interface GameEndEvent extends GameEvent {
  type: 'game_end';
  data: {
    finalScore: number;
    timeElapsed: number;
  };
}

/**
 * Records a game event
 * @param matchId The ID of the match
 * @param event The event to record
 * @returns A promise that resolves when the event is recorded
 */
export const recordEvent = async (matchId: string, event: GameEvent): Promise<void> => {
  try {
    // Log the event locally
    console.log(`Recording event for match ${matchId}:`, event);
    
    // In a real implementation, you would:
    // 1. Send the event to the backend or on-chain program
    // 2. Store the event in a database or blockchain
    // 3. Update the game state
    
    // For now, we'll just simulate this with a timeout
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Example of sending to a backend API:
    // const response = await fetch(`/api/matches/${matchId}/events`, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify(event),
    // });
    // 
    // if (!response.ok) {
    //   throw new Error('Failed to record event');
    // }
  } catch (error) {
    console.error('Error recording event:', error);
    throw error;
  }
};

/**\n * Finalizes a match and handles payouts with platform fee deduction\n * @param matchId The ID of the match to finalize\n * @param winnerPublicKey The public key of the winner\n * @param stakeAmount The amount of tokens staked by each player\n * @param escrowAccount The escrow account holding the staked tokens\n * @param connection Solana connection\n * @param sendTransaction Transaction sender function\n * @returns A promise that resolves when the match is finalized\n */
export const finalizeMatch = async (
  matchId: string, 
  winnerPublicKey: PublicKey,
  stakeAmount: number,
  escrowAccount: string,
  connection: any,
  sendTransaction: any
): Promise<void> => {
  try {
    // Log the finalization
    console.log(`Finalizing match ${matchId} with winner:`, winnerPublicKey.toBase58());
    
    // Calculate total prize pool (2 players * stake amount)
    const totalPrizePool = stakeAmount * 2;
    
    // Calculate platform fee (5% of total prize pool)
    const platformFee = totalPrizePool * PLATFORM_FEE_PERCENTAGE;
    
    // Calculate winner payout (95% of total prize pool)
    const winnerPayout = totalPrizePool - platformFee;
    
    // Create transaction instructions
    const instructions = [];
    
    // Get escrow account public key
    const escrowPublicKey = new PublicKey(escrowAccount);
    
    // Transfer platform fee to admin wallet
    if (platformFee > 0 && PLATFORM_ADMIN_WALLET) {
      const adminPublicKey = new PublicKey(PLATFORM_ADMIN_WALLET);
      const adminTokenAccount = await getAssociatedTokenAddress(
        TOKEN_PROGRAM_ID,
        adminPublicKey,
        new PublicKey(TOKEN_MINT_ADDRESS)
      );
      
      // Check if admin account exists, create if not
      const adminAccountExists = await tokenService.doesTokenAccountExist(connection, adminTokenAccount);
      if (!adminAccountExists) {
        // Add instruction to create admin's associated token account
        const createAccountIx = createAssociatedTokenAccountInstruction(
          ASSOCIATED_TOKEN_PROGRAM_ID,
          TOKEN_PROGRAM_ID,
          new PublicKey(TOKEN_MINT_ADDRESS),
          adminTokenAccount,
          adminPublicKey,
          winnerPublicKey // Using winner as authority for demo
        );
        instructions.push(createAccountIx);
      }
      
      // Convert platform fee to smallest unit
      const feeInSmallestUnit = BigInt(Math.floor(platformFee * Math.pow(10, TOKEN_DECIMALS)));
      
      // Import createTransferInstruction dynamically to avoid import issues
      const { createTransferInstruction } = await import('@solana/spl-token');
      
      // Create transfer instruction from escrow to admin
      const feeTransferInstruction = createTransferInstruction(
        escrowPublicKey,
        adminTokenAccount,
        winnerPublicKey, // Authority
        feeInSmallestUnit
      );
      
      instructions.push(feeTransferInstruction);
    }
    
    // Get winner's associated token account
    const winnerTokenAccount = await getAssociatedTokenAddress(
      TOKEN_PROGRAM_ID,
      winnerPublicKey,
      new PublicKey(TOKEN_MINT_ADDRESS)
    );
    
    // Check if winner account exists, create if not
    const winnerAccountExists = await tokenService.doesTokenAccountExist(connection, winnerTokenAccount);
    if (!winnerAccountExists) {
      // Add instruction to create winner's associated token account
      const createAccountIx = createAssociatedTokenAccountInstruction(
        ASSOCIATED_TOKEN_PROGRAM_ID,
        TOKEN_PROGRAM_ID,
        new PublicKey(TOKEN_MINT_ADDRESS),
        winnerTokenAccount,
        winnerPublicKey,
        winnerPublicKey // Using winner as authority for demo
      );
      instructions.push(createAccountIx);
    }
    
    // Convert winner payout to smallest unit
    const payoutInSmallestUnit = BigInt(Math.floor(winnerPayout * Math.pow(10, TOKEN_DECIMALS)));
    
    // Import createTransferInstruction dynamically to avoid import issues
    const { createTransferInstruction } = await import('@solana/spl-token');
    
    // Create transfer instruction from escrow to winner
    const transferInstruction = createTransferInstruction(
      escrowPublicKey,
      winnerTokenAccount,
      winnerPublicKey, // Authority
      payoutInSmallestUnit
    );
    
    instructions.push(transferInstruction);
    
    // Create transaction
    const transaction = new Transaction().add(...instructions);
    
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = winnerPublicKey;
    
    // Send transaction
    const signature = await sendTransaction(transaction, connection);
    
    // Confirm transaction
    await connection.confirmTransaction(signature, 'processed');
    
    // In a real implementation, you would:
    // 1. Mark the match as finished on-chain or in backend
    // 2. Trigger score update and payout handling
    // 3. Update player statistics/leaderboard
    // 4. Handle NFT minting if applicable
    
    // For now, we'll just simulate this with a timeout
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log(`Match ${matchId} finalized successfully with payout of ${winnerPayout} TEST tokens`);
  } catch (error) {
    console.error('Error finalizing match:', error);
    // If payout cannot be completed, throw error so no funds are lost
    throw error;
  }
};

/**
 * Records a point event (fruit collection or bomb hit)
 * @param matchId The ID of the match
 * @param objectType The type of object (fruit or bomb)
 * @param x The x-coordinate
 * @param y The y-coordinate
 * @returns A promise that resolves when the event is recorded
 */
export const recordPointEvent = async (
  matchId: string, 
  objectType: 'fruit' | 'bomb', 
  x: number, 
  y: number
): Promise<void> => {
  const event: PointEvent = {
    type: 'point',
    timestamp: Date.now(),
    data: {
      objectType,
      x,
      y
    }
  };
  
  return recordEvent(matchId, event);
};

/**
 * Records the end of a game
 * @param matchId The ID of the match
 * @param finalScore The final score
 * @param timeElapsed The time elapsed in seconds
 * @returns A promise that resolves when the event is recorded
 */
export const recordGameEndEvent = async (
  matchId: string, 
  finalScore: number, 
  timeElapsed: number
): Promise<void> => {
  const event: GameEndEvent = {
    type: 'game_end',
    timestamp: Date.now(),
    data: {
      finalScore,
      timeElapsed
    }
  };
  
  return recordEvent(matchId, event);
};