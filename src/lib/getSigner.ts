import { type WalletClient } from 'viem';

export async function getConnectedSigner(): Promise<WalletClient | null> {
  // Add a small delay to ensure wagmi client is initialized
  console.log('Waiting for wagmi client initialization...');
  // await new Promise(resolve => setTimeout(resolve, 100));
  console.log('Attempting to get connected signer...');
  try {
    // For now, return null as this function needs to be updated for wagmi v2
    // The wallet client should be obtained through hooks in React components
    console.log('getConnectedSigner: This function needs to be updated for wagmi v2');
    return null;
  } catch (error) {
    console.error('Error getting wallet client:', error);
    // If there's an error, it likely means no wallet is connected
    return null;
  }
}

export function getSigner(): Promise<WalletClient | null> {
  return getConnectedSigner();
} 