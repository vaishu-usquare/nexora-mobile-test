'use client';

import { useEffect, useCallback, useState } from 'react';
import { useMobileMetaMask } from '@/hooks/useMobileMetaMask';

interface MetaMaskProviderProps {
  children: React.ReactNode;
}

export default function MetaMaskProvider({ children }: MetaMaskProviderProps) {
  // Only run on client side
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const { 
    isMobile, 
    getCurrentChain, 
    forceChainVerification, 
    clearProviderState 
  } = useMobileMetaMask();

  // Global MetaMask event handlers
  const setupGlobalMetaMaskHandlers = useCallback(() => {
    if (!isClient || typeof window === 'undefined' || !window.ethereum) return;

    console.log('Setting up global MetaMask handlers...');

    // Remove any existing listeners first
    window.ethereum.removeAllListeners();

    // Chain changed handler
    window.ethereum.on('chainChanged', (chainId: string) => {
      console.log('Global: Chain changed to:', chainId);
      
      if (isMobile) {
        // Mobile-specific handling with longer delays
        setTimeout(() => {
          console.log('Mobile: Processing chain change...');
          forceChainVerification();
          
          // Force page reload for mobile after chain change
          setTimeout(() => {
            console.log('Mobile: Forcing page reload after chain change');
            window.location.reload();
          }, 2000);
        }, 1500);
      } else {
        // Desktop handling
        setTimeout(() => {
          forceChainVerification();
        }, 1000);
      }
    });

    // Accounts changed handler
    window.ethereum.on('accountsChanged', (accounts: string[]) => {
      console.log('Global: Accounts changed:', accounts);
      
      if (isMobile) {
        // Mobile-specific handling
        setTimeout(() => {
          console.log('Mobile: Processing account change...');
          forceChainVerification();
          
          // Force page reload for mobile after account change
          setTimeout(() => {
            console.log('Mobile: Forcing page reload after account change');
            window.location.reload();
          }, 2000);
        }, 1500);
      } else {
        // Desktop handling
        setTimeout(() => {
          forceChainVerification();
        }, 1000);
      }
    });

    // Disconnect handler
    window.ethereum.on('disconnect', () => {
      console.log('Global: MetaMask disconnected');
      
      if (isMobile) {
        // Force page reload on disconnect for mobile
        setTimeout(() => {
          console.log('Mobile: Forcing page reload on disconnect');
          window.location.reload();
        }, 1000);
      }
    });

    // Connect handler
    window.ethereum.on('connect', (connectInfo: any) => {
      console.log('Global: MetaMask connected:', connectInfo);
      
      if (isMobile) {
        // Force chain verification on connect for mobile
        setTimeout(() => {
          forceChainVerification();
        }, 2000);
      }
    });

    // Error handler
    window.ethereum.on('error', (error: any) => {
      console.error('Global: MetaMask error:', error);
      
      if (isMobile) {
        // Clear provider state and reload on error for mobile
        setTimeout(() => {
          console.log('Mobile: Clearing provider state due to error');
          clearProviderState();
        }, 1000);
      }
    });

  }, [isMobile, forceChainVerification, clearProviderState]);

  // Setup handlers on mount
  useEffect(() => {
    if (!isClient) return;
    setupGlobalMetaMaskHandlers();

    // Cleanup function
    return () => {
      if (isClient && window.ethereum) {
        window.ethereum.removeAllListeners();
      }
    };
  }, [setupGlobalMetaMaskHandlers, isClient]);

  // Listen for custom chain verification events
  useEffect(() => {
    if (!isClient) return;
    
    const handleChainVerified = (event: CustomEvent) => {
      console.log('Chain verification event received:', event.detail);
    };

    const handleMetaMaskReset = () => {
      console.log('MetaMask reset requested');
      clearProviderState();
    };

    // Add event listeners for custom events
    if (typeof window !== 'undefined') {
      window.addEventListener('chainVerified', handleChainVerified as EventListener);
      window.addEventListener('resetMetaMask', handleMetaMaskReset as EventListener);
    }

    return () => {
      if (isClient && typeof window !== 'undefined') {
        window.removeEventListener('chainVerified', handleChainVerified as EventListener);
        window.removeEventListener('resetMetaMask', handleMetaMaskReset as EventListener);
      }
    };
  }, [clearProviderState, isClient]);

  // Expose global functions for debugging
  useEffect(() => {
    if (!isClient || typeof window === 'undefined') return;
    
    (window as any).debugMetaMask = {
      getCurrentChain,
      forceChainVerification,
      clearProviderState,
      isMobile,
    };
  }, [getCurrentChain, forceChainVerification, clearProviderState, isMobile, isClient]);

  return <>{children}</>;
}
