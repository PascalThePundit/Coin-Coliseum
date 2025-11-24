import { useWallet } from '@solana/wallet-adapter-react';
import { useCallback, useEffect, useState } from 'react';
import { useUserRegistration } from './useUserRegistration';

// Greek mythology names for username generation
const GREEK_NAMES = [
  'Zeus', 'Poseidon', 'Hades', 'Apollo', 'Artemis', 'Athena', 'Ares', 'Aphrodite',
  'Hermes', 'Hera', 'Demeter', 'Dionysus', 'Hephaestus', 'Persephone',
  'Hestia', 'Nike', 'Tyche', 'Eros', 'Thanatos', 'Hypnos', 'Morpheus', 'Iris',
  'Hebe', 'Ganymede', 'Momus', 'Nemesis', 'Phobos', 'Deimos', 'Eris', 'Discordia'
];

export const useWalletConnection = () => {
  const { publicKey, connected, disconnect } = useWallet();
  const { isRegistered, registerUser } = useUserRegistration();
  const [username, setUsername] = useState<string | null>(null);

  // Generate a random 4-digit number
  const generateRandomNumber = useCallback(() => {
    return Math.floor(1000 + Math.random() * 9000);
  }, []);

  // Generate a username from Greek mythology + random number
  const generateUsername = useCallback(() => {
    const randomName = GREEK_NAMES[Math.floor(Math.random() * GREEK_NAMES.length)];
    const randomNumber = generateRandomNumber();
    return `${randomName}${randomNumber}`;
  }, [generateRandomNumber]);

  // Get or create username for connected wallet
  const getOrCreateUsername = useCallback(() => {
    if (!publicKey) return null;

    const walletKey = publicKey.toBase58();
    const storedUsername = localStorage.getItem(`username_${walletKey}`);
    
    if (storedUsername) {
      return storedUsername;
    } else {
      const newUsername = generateUsername();
      localStorage.setItem(`username_${walletKey}`, newUsername);
      return newUsername;
    }
  }, [publicKey, generateUsername]);

  // Handle wallet connection
  useEffect(() => {
    if (connected && publicKey) {
      const newUsername = getOrCreateUsername();
      setUsername(newUsername);
    } else {
      setUsername(null);
    }
  }, [connected, publicKey, getOrCreateUsername]);

  // Handle logout
  const handleLogout = useCallback(() => {
    disconnect();
    setUsername(null);
  }, [disconnect]);

  return {
    username,
    connected,
    isRegistered,
    registerUser,
    handleLogout
  };
};