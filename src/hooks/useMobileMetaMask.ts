import { useEffect, useCallback, useState } from 'react';

interface UseMobileMetaMaskReturn {
  isMobile: boolean;
  getCurrentChain: () => Promise<string | null>;
  switchChain: (targetChainId: string) => Promise<boolean>;
  forceChainVerification: () => Promise<void>;
  clearProviderState: () => void;
}

export const useMobileMetaMask = (): UseMobileMetaMaskReturn => {
  const [isMobile] = useState(() => {
    // Check if we're in a browser environment
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return false;
    }
    
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  });

  // Get current chain with error handling
  const getCurrentChain = useCallback(async (): Promise<string | null> => {
    try {
      if (!window.ethereum) {
        console.warn('MetaMask not detected');
        return null;
      }

      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      console.log('Current chain detected:', chainId);
      return chainId;
    } catch (error) {
      console.error('Error getting current chain:', error);
      return null;
    }
  }, []);

  // Switch chain with mobile-specific handling
  const switchChain = useCallback(async (targetChainId: string): Promise<boolean> => {
    try {
      if (!window.ethereum) {
        console.error('MetaMask not detected');
        return false;
      }

      console.log(`Attempting to switch to chain: ${targetChainId}`);

      // Try to switch chain
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: targetChainId }],
      });

      // Mobile-specific: Add longer delay for mobile devices
      const delay = isMobile ? 3000 : 2000;
      
      // Wait then verify the switch
      setTimeout(async () => {
        const currentChain = await getCurrentChain();
        if (currentChain !== targetChainId) {
          console.warn('Chain switch may not have completed on mobile');
          // Force page reload for mobile if chain switch verification fails
          if (isMobile) {
            console.log('Forcing page reload for mobile chain switch');
            window.location.reload();
          }
        } else {
          console.log('Chain switch verified successfully');
        }
      }, delay);

      return true;
    } catch (error: any) {
      console.error('Chain switch failed:', error);
      
      // Handle specific error codes
      if (error.code === 4902) {
        // Chain not added, try to add it
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [getNetworkConfig(targetChainId)],
          });
          return true;
        } catch (addError) {
          console.error('Failed to add network:', addError);
          return false;
        }
      }
      
      return false;
    }
  }, [isMobile, getCurrentChain]);

  // Force chain verification after any MetaMask interaction
  const forceChainVerification = useCallback(async (): Promise<void> => {
    try {
      console.log('Forcing chain verification...');
      const currentChain = await getCurrentChain();
      
      if (currentChain) {
        console.log('Current chain verified:', currentChain);
        
        // For mobile, dispatch a custom event that components can listen to
        if (isMobile) {
          const event = new CustomEvent('chainVerified', { 
            detail: { chainId: currentChain } 
          });
          window.dispatchEvent(event);
        }
      }
    } catch (error) {
      console.error('Chain verification failed:', error);
    }
  }, [isMobile, getCurrentChain]);

  // Clear any cached provider data
  const clearProviderState = useCallback((): void => {
    try {
      if (window.ethereum) {
        // Remove all existing listeners
        window.ethereum.removeAllListeners();
        console.log('Cleared all MetaMask listeners');
        
        // Re-initialize the connection
        setTimeout(() => {
          if (window.ethereum) {
            // Re-add essential listeners
            window.ethereum.on('chainChanged', (chainId: string) => {
              console.log('Chain changed to:', chainId);
              // Force page reload for mobile
              if (isMobile) {
                setTimeout(() => {
                  window.location.reload();
                }, 1500);
              }
            });

            window.ethereum.on('accountsChanged', (accounts: string[]) => {
              console.log('Accounts changed:', accounts);
              // Force page reload for mobile
              if (isMobile) {
                setTimeout(() => {
                  window.location.reload();
                }, 1500);
                }
            });
          }
        }, 100);
      }
    } catch (error) {
      console.error('Error clearing provider state:', error);
    }
  }, [isMobile]);

  // Initialize mobile-specific MetaMask handling
  useEffect(() => {
    if (typeof window === 'undefined' || !window.ethereum) return;

    console.log('Initializing mobile MetaMask handlers...');

    // Clear any existing listeners first
    clearProviderState();

    // Set up mobile-optimized event handlers
    if (isMobile) {
      // Add longer delays and force reloads for mobile
      window.ethereum.on('chainChanged', (chainId: string) => {
        console.log('Mobile: Chain changed to:', chainId);
        // Force page reload after chain change on mobile
        setTimeout(() => {
          console.log('Mobile: Forcing page reload after chain change');
          window.location.reload();
        }, 1500);
      });

      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        console.log('Mobile: Accounts changed:', accounts);
        // Force page reload after account change on mobile
        setTimeout(() => {
          console.log('Mobile: Forcing page reload after account change');
          window.location.reload();
        }, 1500);
      });

      // Add disconnect handler for mobile
      window.ethereum.on('disconnect', () => {
        console.log('Mobile: MetaMask disconnected');
        // Force page reload on disconnect for mobile
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      });
    }

    // Cleanup function
    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners();
      }
    };
  }, [isMobile, clearProviderState]);

  return {
    isMobile,
    getCurrentChain,
    switchChain,
    forceChainVerification,
    clearProviderState,
  };
};

// Helper function to get network configuration
function getNetworkConfig(chainId: string) {
  switch (chainId) {
    case '0x38': // BSC Mainnet
      return {
        chainId: '0x38',
        chainName: 'BNB Smart Chain',
        rpcUrls: ['https://bsc-dataseed1.bnbchain.org'],
        nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
        blockExplorerUrls: ['https://bscscan.com']
      };
    case '0x61': // BSC Testnet
      return {
        chainId: '0x61',
        chainName: 'BSC Testnet',
        rpcUrls: ['https://data-seed-prebsc-1-s1.binance.org:8545/'],
        nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
        blockExplorerUrls: ['https://testnet.bscscan.com']
      };
    case '0x1': // Ethereum Mainnet
      return {
        chainId: '0x1',
        chainName: 'Ethereum Mainnet',
        rpcUrls: ['https://eth.llamarpc.com'],
        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrls: ['https://etherscan.io']
      };
    case '0x89': // Polygon
      return {
        chainId: '0x89',
        chainName: 'Polygon',
        rpcUrls: ['https://polygon-rpc.com'],
        nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
        blockExplorerUrls: ['https://polygonscan.com']
      };
    case '0xa4b1': // Arbitrum
      return {
        chainId: '0xa4b1',
        chainName: 'Arbitrum',
        rpcUrls: ['https://arb1.arbitrum.io/rpc'],
        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrls: ['https://arbiscan.io']
      };
    case '0x2105': // Base
      return {
        chainId: '0x2105',
        chainName: 'Base',
        rpcUrls: ['https://mainnet.base.org'],
        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrls: ['https://basescan.org']
      };
    case '0x14a34': // Base Sepolia
      return {
        chainId: '0x14a34',
        chainName: 'Base Sepolia Testnet',
        rpcUrls: ['https://sepolia.base.org'],
        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrls: ['https://sepolia.basescan.org']
      };
    default:
      throw new Error(`Unsupported network: ${chainId}`);
  }
}
