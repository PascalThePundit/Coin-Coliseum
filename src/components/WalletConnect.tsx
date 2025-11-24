import React from 'react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

const WalletConnect: React.FC = () => {
  return (
    <div className="mb-4">
      <WalletMultiButton className="bg-green-600 hover:bg-green-700 text-white rounded">
        <span className="font-bold">TEST</span> Wallet
      </WalletMultiButton>
    </div>
  );
};

export default WalletConnect;
