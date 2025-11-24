import { useWallet } from '@solana/wallet-adapter-react';
import { Connection, PublicKey } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, AccountLayout, getAssociatedTokenAddress } from '@solana/spl-token';
import { useEffect, useState } from 'react';

// Get token balance for a wallet
export async function getTokenBalance(connection: Connection, walletPublicKey: PublicKey, mintAddress: string) {
  try {
    if (!walletPublicKey || !mintAddress) return 0;
    
    const mintPublicKey = new PublicKey(mintAddress);
    const associatedTokenAddress = await getAssociatedTokenAddress(mintPublicKey, walletPublicKey);
    
    const accountInfo = await connection.getAccountInfo(associatedTokenAddress);
    if (!accountInfo) return 0;
    
    const accountData = AccountLayout.decode(accountInfo.data as Buffer);
    return Number(accountData.amount) / 10**9; // Assuming 9 decimals
  } catch (error) {
    console.error('Error fetching token balance:', error);
    return 0;
  }
}

// Custom hook to fetch token balance
export function useTokenBalance(mintAddress: string | undefined) {
  const { publicKey, connected } = useWallet();
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchBalance = async () => {
      if (!connected || !publicKey || !mintAddress) {
        setBalance(0);
        setLoading(false);
        return;
      }
      
      setLoading(true);
      try {
        const connection = new Connection(process.env.SOLANA_RPC_ENDPOINT || 'https://api.devnet.solana.com');
        const tokenBalance = await getTokenBalance(connection, publicKey, mintAddress);
        setBalance(tokenBalance);
      } catch (error) {
        console.error('Error fetching token balance:', error);
        setBalance(0);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBalance();
    
    // Refresh balance every 30 seconds
    const interval = setInterval(fetchBalance, 30000);
    return () => clearInterval(interval);
  }, [publicKey, connected, mintAddress]);
  
  return { balance, loading };
}