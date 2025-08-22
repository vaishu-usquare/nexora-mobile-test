import { useAccount, useChainId } from 'wagmi';
import { NETWORK_CONFIG } from '@/lib/contracts';

export const useNetworkCheck = () => {
  const chainId = useChainId();
  const { isConnected } = useAccount();

  const isCorrectNetwork = chainId === NETWORK_CONFIG.CHAIN_ID;
  const isBSC = chainId === NETWORK_CONFIG.CHAIN_ID; // env-driven

  const switchToBSC = () => {
    // For now, just show a message to manually switch
    if (typeof window !== 'undefined') {
      alert(`Please switch to the required network (chainId ${NETWORK_CONFIG.CHAIN_ID}) in your wallet to proceed.`);
    }
  };

  return {
    isCorrectNetwork,
    isBSC,
    currentChainId: chainId,
    switchToBSC,
    isConnected,
  };
};