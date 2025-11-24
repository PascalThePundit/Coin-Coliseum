// Chain configuration
export const PROGRAM_ID = process.env.REACT_APP_PROGRAM_ID || 'YOUR_PROGRAM_ID_HERE';
export const CLUSTER = process.env.REACT_APP_CLUSTER || 'devnet';
export const RPC_ENDPOINT = process.env.REACT_APP_RPC_ENDPOINT || 
  (CLUSTER === 'devnet' ? 'https://api.devnet.solana.com' : 'https://api.mainnet-beta.solana.com');

// Staking configuration
export const STAKING_TOKEN_MINT = process.env.REACT_APP_STAKING_TOKEN_MINT || null;
export const MIN_STAKE_AMOUNT = process.env.REACT_APP_MIN_STAKE_AMOUNT || 0.1; // In SOL or token units

// Game configuration
export const GAME_TYPES = {
  LUCK_ARENA: 'luck_arena',
  ROCK_PAPER_SCISSORS: 'rock_paper_scissors',
  GRAB_AND_GO: 'grab_and_go',
  SNAKE: 'snake',
  FRUIT_SLICE: 'fruit_slice'
} as const;

// Spectate configuration
export const MIN_SPECTATE_STAKE_SOL = 0.1; // Minimum stake to appear in spectate (in SOL)
export const MIN_SPECTATE_STAKE_USD = 10; // Minimum stake to appear in spectate (in USD)

// Stub mode for development
export const USE_STUBS = process.env.REACT_APP_USE_STUBS === 'true';

// Export types
export type GameType = typeof GAME_TYPES[keyof typeof GAME_TYPES];