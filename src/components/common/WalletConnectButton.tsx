'use client';

import { useState, useRef, useEffect } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { useChainId, useSwitchChain } from 'wagmi';
import { mainnet, polygon, arbitrum, bsc } from 'wagmi/chains';
import Toast from './Toast';
import { useMobileMetaMask } from '@/hooks/useMobileMetaMask';

export default function WalletConnectButton() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { address } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();
  
  // Mobile MetaMask handling
  const { 
    isMobile, 
    getCurrentChain, 
    switchChain: mobileSwitchChain, 
    forceChainVerification 
  } = useMobileMetaMask();
  
  // ref to store RainbowKit connect modal opener
  const openConnectModalRef = useRef<(() => void) | null>(null);

  // Expose global accessor on client once (inside component to access ref)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Define a getter so calls always use latest ref
    try {
      Object.defineProperty(window, 'openWalletConnectModal', {
        configurable: true,
        enumerable: false,
        get() { return openConnectModalRef.current; },
      });
    } catch {
      // ignore define failures
    }
  }, []);

  // Listen for custom connect-wallet event dispatched elsewhere (e.g. Plan page)
  useEffect(() => {
    const handler = () => {
      if (openConnectModalRef.current) {
        openConnectModalRef.current();
      }
    };
    window.addEventListener('connect-wallet', handler as EventListener);
    return () => window.removeEventListener('connect-wallet', handler as EventListener);
  }, []);

  // Mobile-optimized chain switching
  const handleMobileChainSwitch = async (targetChainId: number) => {
    try {
      if (isMobile) {
        console.log('Using mobile-optimized chain switch...');
        const success = await mobileSwitchChain(targetChainId.toString(16));
        
        if (success) {
          // Force chain verification for mobile
          setTimeout(async () => {
            await forceChainVerification();
          }, 2000);
        }
        
        return success;
      } else {
        // Use regular wagmi switchChain for desktop
        return await switchChain({ chainId: targetChainId });
      }
    } catch (error) {
      console.error('Chain switch failed:', error);
      return false;
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Copy address to clipboard
  const copyAddress = async () => {
    if (address) {
      try {
        await navigator.clipboard.writeText(address);
        setToastMessage('Wallet address copied to clipboard!');
        setShowToast(true);
      } catch (err) {
        setToastMessage('Failed to copy address');
        setShowToast(true);
        console.error('Failed to copy address:', err);
      }
    }
  };

  return (
    <div>
      <ConnectButton.Custom>
        {({
          account,
          chain,
          openAccountModal,
          openChainModal,
          openConnectModal,
          authenticationStatus,
          mounted,
        }) => {
        openConnectModalRef.current = openConnectModal;
        const ready = mounted && authenticationStatus !== 'loading';
        const connected =
          ready &&
          account &&
          chain &&
          (!authenticationStatus ||
            authenticationStatus === 'authenticated');

        return (
          <div
            {...(!ready && {
              'aria-hidden': true,
              'style': {
                opacity: 0,
                pointerEvents: 'none',
                userSelect: 'none',
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    onClick={openConnectModal}
                    type="button"
                    className="flex items-center gap-2 px-4 py-2 bg-[#315591] text-white rounded-lg hover:bg-[#2a4a7a] transition-colors duration-200 font-medium"
                  >
                    Connect Wallet
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    type="button"
                    className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200 font-medium"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Wrong network
                  </button>
                );
              }

              return (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    type="button"
                    className="flex items-center gap-2 px-4 py-2 bg-[#315591] text-white rounded-lg hover:bg-[#2a4a7a] transition-colors duration-200 font-medium"
                  >
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
                      {account.displayName.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:inline">
                      {account.displayName}
                      {account.displayBalance
                        ? ` (${account.displayBalance})`
                        : ''}
                    </span>
                    <span className="sm:hidden">
                      {account.displayName.slice(0, 4)}...{account.displayName.slice(-4)}
                    </span>
                    <svg 
                      width="16" 
                      height="16" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                    >
                      <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {isDropdownOpen && (
                    <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50">
                      {/* Header */}
                      <div className="p-4 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#315591] text-white flex items-center justify-center text-sm font-semibold">
                            {account.displayName.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <div className="text-gray-900 font-medium">
                              {account.displayName}
                            </div>
                            <div className="text-gray-500 text-sm">
                              {account.displayBalance || '0 ETH'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Network Section */}
                       <div className="p-4 border-b border-gray-100">
                         <div className="flex items-center justify-between mb-3">
                           <span className="text-sm font-medium text-gray-700">Network</span>
                           <button
                             onClick={openChainModal}
                             className="text-[#315591] text-sm hover:underline"
                           >
                             Change
                           </button>
                         </div>
                         <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                           <div className="w-5 h-5 rounded-full flex items-center justify-center">
                             {chainId === mainnet.id ? (
                               <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                                 <span className="text-white text-xs font-bold">E</span>
                               </div>
                             ) : chainId === polygon.id ? (
                               <div className="w-5 h-5 rounded-full bg-[#315591] flex items-center justify-center">
                                 <span className="text-white text-xs font-bold">P</span>
                               </div>
                             ) : chainId === arbitrum.id ? (
                               <div className="w-5 h-5 rounded-full bg-blue-800 flex items-center justify-center">
                                 <span className="text-white text-xs font-bold">A</span>
                               </div>
                             ) : chainId === bsc.id ? (
                               <div className="w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center">
                                 <span className="text-white text-xs font-bold">B</span>
                               </div>
                             ) : (
                               <div className="w-5 h-5 rounded-full bg-gray-500 flex items-center justify-center">
                                 <span className="text-white text-xs font-bold">?</span>
                               </div>
                             )}
                           </div>
                           <span className="text-sm font-medium text-gray-900">
                             {chainId === mainnet.id ? 'Ethereum' : 
                              chainId === polygon.id ? 'Polygon' : 
                              chainId === arbitrum.id ? 'Arbitrum' : 
                              chainId === bsc.id ? 'BSC' : 
                              `Chain ID: ${chainId}`}
                           </span>
                         </div>
                       </div>

                      {/* Quick Network Switcher */}
                      <div className="p-4 border-b border-gray-100">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-gray-700">Quick Switch</span>
                          {isMobile && (
                            <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                              📱 Mobile
                            </span>
                          )}
                        </div>
                        {isMobile && (
                          <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="text-blue-700 text-xs">
                              <strong>Mobile Tip:</strong> After switching networks, the page will automatically reload to ensure proper synchronization.
                            </div>
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={async () => {
                              await handleMobileChainSwitch(mainnet.id);
                              setIsDropdownOpen(false);
                            }}
                            className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                              chainId === mainnet.id
                                ? 'bg-[#315591] text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            Ethereum
                          </button>
                          <button
                            onClick={async () => {
                              await handleMobileChainSwitch(polygon.id);
                              setIsDropdownOpen(false);
                            }}
                            className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                              chainId === polygon.id
                                ? 'bg-[#315591] text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            Polygon
                          </button>
                          <button
                            onClick={async () => {
                              await handleMobileChainSwitch(arbitrum.id);
                              setIsDropdownOpen(false);
                            }}
                            className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                              chainId === arbitrum.id
                                ? 'bg-[#315591] text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            Arbitrum
                          </button>
                          <button
                             onClick={async () => {
                               await handleMobileChainSwitch(bsc.id);
                               setIsDropdownOpen(false);
                             }}
                             className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                               chainId === bsc.id
                                 ? 'bg-yellow-500 text-white'
                                 : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                             }`}
                           >
                             BSC
                           </button>
                        </div>
                      </div> 

                      {/* Address Section */}
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">Address</span>
                          <button
                            onClick={copyAddress}
                            className="text-[#315591] text-sm hover:underline flex items-center gap-1"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                              <path d="M8 4V2C8 1.44772 8.44772 1 9 1H21C21.5523 1 22 1.44772 22 2V14C22 14.5523 21.5523 15 21 15H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M16 8V6C16 5.44772 15.5523 5 15 5H3C2.44772 5 2 5.44772 2 6V18C2 18.5523 2.44772 19 3 19H15C15.5523 19 16 18.5523 16 18V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            Copy
                          </button>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <code className="text-sm text-gray-900 break-all">
                            {account.address}
                          </code>
                        </div>
                      </div>

                      {/* Disconnect */}
                      <div className="p-4 border-t border-gray-100">
                        <button
                          onClick={() => {
                            openAccountModal();
                            setIsDropdownOpen(false);
                          }}
                          className="w-full text-left text-red-600 hover:text-red-700 text-sm font-medium"
                        >
                          Disconnect Wallet
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
    
    {/* Toast Notification */}
    {showToast && (
      <Toast
        id="wallet-toast"
        message={toastMessage}
        type={toastMessage.includes('Failed') ? 'error' : 'success'}
        onClose={() => setShowToast(false)}
      />
    )}
  </div>
  );
}