import { useWallet } from '@solana/wallet-adapter-react';
import { useCallback, useEffect, useState } from 'react';
import { useToken } from './useToken';

export const useUserRegistration = () => {
  const { publicKey, connected } = useWallet();
  const { mintTokens, balance } = useToken();
  const [isRegistered, setIsRegistered] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationError, setRegistrationError] = useState<string | null>(null);

  // Check if user is already registered
  const checkRegistration = useCallback(() => {
    if (!publicKey) return false;
    
    const walletKey = publicKey.toBase58();
    const registered = localStorage.getItem(`registered_${walletKey}`);
    return registered === 'true';
  }, [publicKey]);

  // Register new user and mint tokens
  const registerUser = useCallback(async () => {
    if (!publicKey || !connected) {
      setRegistrationError('Wallet not connected');
      return false;
    }

    // Check if already registered
    if (checkRegistration()) {
      setIsRegistered(true);
      return true;
    }

    setIsRegistering(true);
    setRegistrationError(null);

    try {
      // Mint 100 TEST tokens to the user
      const signature = await mintTokens(100);
      
      if (signature) {
        // Mark as registered in localStorage
        const walletKey = publicKey.toBase58();
        localStorage.setItem(`registered_${walletKey}`, 'true');
        setIsRegistered(true);
        return true;
      } else {
        throw new Error('Failed to mint tokens');
      }
    } catch (error) {
      console.error('Error registering user:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to register user';
      setRegistrationError(errorMessage);
      return false;
    } finally {
      setIsRegistering(false);
    }
  }, [publicKey, connected, checkRegistration, mintTokens]);

  // Auto-register on wallet connect
  useEffect(() => {
    if (connected && publicKey) {
      const alreadyRegistered = checkRegistration();
      setIsRegistered(alreadyRegistered);
      
      // If not registered and has no tokens, register automatically
      if (!alreadyRegistered && (balance === 0 || balance === null)) {
        registerUser();
      }
    } else {
      setIsRegistered(false);
    }
  }, [connected, publicKey, checkRegistration, registerUser, balance]);

  return {
    isRegistered,
    isRegistering,
    registrationError,
    registerUser,
    checkRegistration
  };
};