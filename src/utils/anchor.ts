import { useWallet } from '@solana/wallet-adapter-react';
import { AnchorProvider, Program, web3 } from '@project-serum/anchor';
import idl from '../anchor/coin_coliseum.json';

const PROGRAM_ID = new web3.PublicKey('11111111111111111111111111111112');

export function useAnchor() {
  const { publicKey, signTransaction, signAllTransactions, wallet, connected } = useWallet();
  const connection = new web3.Connection(web3.clusterApiUrl('devnet'));
  // Wrap wallet to match Anchor's Wallet interface
  const anchorWallet = wallet && publicKey && signTransaction && signAllTransactions
    ? {
        signTransaction,
        signAllTransactions,
        publicKey,
      }
    : undefined;
  const provider = anchorWallet ? new AnchorProvider(connection, anchorWallet, {}) : undefined;
  const program = provider ? new Program(idl, PROGRAM_ID, provider) : undefined;
  return { program, provider, publicKey, connected };
}
