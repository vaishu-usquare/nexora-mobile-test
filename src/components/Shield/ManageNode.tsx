import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import useProfile from '../../hooks/useProfile';
import { takeAllowance, performDeposit, takeAllowanceOnly } from '@/lib/nodeDeposit';
import { getContractAddress } from '@/lib/contracts';
import { ethers } from 'ethers';
import { useSwitchChain } from 'wagmi';
import { useMobileMetaMask } from '@/hooks/useMobileMetaMask';

interface DepositItem {
  id: string;
  depositId: number;
  nodeNft: string;
  nftTokenId: number;
  amount: string; // human readable amount (already in token units per API sample)
  tokenSymbol: string;
  amountUSD: number;
  transactionHash: string;
  timestamp: string;
  currentTotalDeposited?: string;
  currentTotalDepositedUSD?: number;
  maxDepositLimit?: number;
  depositCapacityPercentage?: number;
  remainingCapacity?: number;
  totalDeposits?: number;
}

interface ManageNodeProps {
  price: string;
  dateOfPurchase: string;
  orderId: string;
  nftId: string; // tokenRange or tokenId label
  status: string;
  amountMinted: string;
  deposited: string; // fallback/display when no live data
  maxDeposit: string; // fallback
  progress: number; // fallback
  product?: string;
  deposits?: DepositItem[]; // live deposit entries (optional)
  onDepositSuccess?: () => Promise<void> | void; // new callback
  summaryByNFT?: { totalDeposited?: string; depositCount?: number }; // optional summary fallback
  summaryList?: { nodeNft: string; totalDeposited: string; totalDepositedUSD?: number; depositCount: number; lastDeposit: string; tokensUsed?: string[] }[];
  nodeNft?: string; // Add nodeNft contract address for filtering
  manageTokenId?: string; // Add manageTokenId for filtering
}

// Typing for auth slice to avoid 'unknown' access errors
type AuthSlice = {
  user?: {
    uniqueUserId?: string;
    id?: string;
    username?: string;
  } | null;
};

const ManageNode: React.FC<ManageNodeProps> = ({
  price,
  dateOfPurchase,
  orderId,
  nftId,
  status,
  amountMinted,
  deposited,
  maxDeposit,
  progress,
  product = 'Ignite',
  deposits = [],
  onDepositSuccess,
  summaryByNFT,
  summaryList = [],
  nodeNft,
  manageTokenId,
}) => {
  // Use wagmi switchChain which supports WalletConnect connectors (mobile)
  // const { switchChain } = useSwitchChain();
  
  // Mobile MetaMask handling
  const { 
    isMobile, 
    getCurrentChain, 
    switchChain: mobileSwitchChain, 
    forceChainVerification, 
    clearProviderState 
  } = useMobileMetaMask();

  // Use wagmi switchChain which supports WalletConnect connectors (mobile)
  const { switchChain } = useSwitchChain();

  const router = useRouter();
  const user = useSelector((state: RootState & { auth: AuthSlice }) => state.auth.user);
  const { profileData } = useProfile();

  // Latest aggregate from deposits API (first entry assumed latest)
  const latest = deposits[0];
  
  // TOTAL deposited in token units (cumulative) 
  const cumulativeDepositedTokens = React.useMemo(()=> {
    if (deposits.length) return deposits.reduce((sum, d) => sum + (parseFloat(d.amount)||0), 0);
    if (summaryByNFT?.totalDeposited) return parseFloat(summaryByNFT.totalDeposited) || 0;
    const match = (deposited||'').replace(/,/g,'').match(/\d+(?:\.\d+)?/); return match? Number(match[0]):0;
  }, [deposits, summaryByNFT?.totalDeposited, deposited]);

  // Show API overview data - totalDeposited (token units) from API/summary (now cumulative)
  const apiTotalDepositedNum = cumulativeDepositedTokens;
  const apiTotalDeposited = String(apiTotalDepositedNum);
  const apiTotalDepositedUSD = latest?.currentTotalDepositedUSD || 0; // may be 0 / missing
  
  // Get initial purchase amount in USD
  const initialPurchaseUSD = (() => {
    const match = (price || '').replace(/,/g,'').match(/\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : 0;
  })();
  
  // Use only API deposited USD value (don't add purchase price)
  const totalDepositedUSD = apiTotalDepositedUSD > 0 ? apiTotalDepositedUSD : apiTotalDepositedNum;
  
  const liveDepositedRaw = latest?.currentTotalDeposited ? Number(latest.currentTotalDeposited) : (() => {
    if (!deposits.length && summaryByNFT?.totalDeposited) return Number(summaryByNFT.totalDeposited);
    const match = (deposited || '').replace(/,/g,'').match(/\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : 0;
  })();
  const liveTokenSymbol = latest?.tokenSymbol || (deposits[0]?.tokenSymbol) || deposited.split(' ').pop() || 'USDT';
  // ALWAYS use frontend static max deposit value (token units, e.g. USDT)
  const liveMaxNumeric = (() => {
    const match = (maxDeposit || '').replace(/,/g,'').match(/\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : 0;
  })();
  
  // Debug logging after all variables are declared
  console.log('[ManageNode] Debug Info:', {
    product,
    originalPrice: price,
    initialPurchaseUSD,
    apiTotalDepositedUSD,
    totalDepositedUSD,
    originalMaxDeposit: maxDeposit,
    liveMaxNumeric,
    ignoreAPILimit: 'Always using frontend static maxDeposit value'
  });
  
  // Calculate progress based on USD deposits vs max (use USD values for capacity calculations)
  const liveProgressBase = liveMaxNumeric ? Math.min(100, (totalDepositedUSD / liveMaxNumeric) * 100) : 0;
  const liveRemainingBaseTokens = liveMaxNumeric ? Math.max(0, liveMaxNumeric - totalDepositedUSD) : 0;

  // Optimistic state after a deposit submission (before API reflects)
  const [optimistic, setOptimistic] = React.useState<{ deposited?: number; progress?: number; remaining?: number }>(()=>({}));

  const displayDepositedNumber = optimistic.deposited !== undefined ? optimistic.deposited : totalDepositedUSD;
  const displayProgress = optimistic.progress !== undefined ? optimistic.progress : Number(liveProgressBase.toFixed(2));
  const displayRemaining = optimistic.remaining !== undefined ? optimistic.remaining : liveRemainingBaseTokens;

  // Display strings with proper formatting (use cumulative tokens)
  const liveDeposited = `${apiTotalDepositedNum.toLocaleString(undefined,{maximumFractionDigits:2})} ${liveTokenSymbol}${apiTotalDepositedUSD > 0 ? ` ($${apiTotalDepositedUSD.toLocaleString(undefined,{maximumFractionDigits:2})})` : ''}`;
  const totalDepositedDisplay = `${totalDepositedUSD.toLocaleString(undefined,{maximumFractionDigits:2})} USD`;
  const liveMax = liveMaxNumeric ? `${liveMaxNumeric.toLocaleString()} USDT` : maxDeposit;
  
  // Calculate remaining capacity correctly - max minus deposited USD amount only (not token amount)
  const remainingCapacityUSDT = liveMaxNumeric ? Math.max(0, liveMaxNumeric - totalDepositedUSD) : 0;
  // If we have an optimistic remaining value prefer that for button disabling logic
  const effectiveRemainingCapacityUSDT = optimistic.remaining !== undefined ? optimistic.remaining : remainingCapacityUSDT;
  // Remaining capacity (USD)
  const remainingCapacityTokens = liveMaxNumeric ? Math.max(0, liveMaxNumeric - totalDepositedUSD) : 0;
  const effectiveRemainingCapacityTokens = optimistic.remaining !== undefined ? optimistic.remaining : remainingCapacityTokens;
  const remainingCapacity = `${(effectiveRemainingCapacityTokens < 0 ? 0 : effectiveRemainingCapacityTokens).toLocaleString(undefined,{maximumFractionDigits:2})} USDT`;
  const percent = displayProgress; // progress bar percent (token based)
  const CAPACITY_EPS = 0.0001;
  const isMaxCapacityReached = effectiveRemainingCapacityTokens <= CAPACITY_EPS;

  // New: unified summary mode flag (show summaryList inside main history table when no deposits)
  const isSummaryMode = !deposits.length && summaryList.length > 0;

  // Helper: get numeric user id priority order
  const getUserId = (): number => {
    if (profileData?.uniqueUserId) {
      const n = parseInt(profileData.uniqueUserId); if (!isNaN(n)) return n;
    }
    if (user?.uniqueUserId) { const n = parseInt(user.uniqueUserId); if (!isNaN(n)) return n; }
    if (profileData?.id) { const n = parseInt(profileData.id); if (!isNaN(n)) return n; }
    if (user?.id) { const n = parseInt(user.id); if (!isNaN(n)) return n; }
    console.warn('No valid user ID found, fallback 1');
    return 1;
  };

  const isValidEthereumAddress = (address: string): boolean => {
    return /^0x[a-fA-F0-9]{40}$/.test(address || '');
  };

  // Drawer state
  const [showDeposit, setShowDeposit] = React.useState(false);
  const [depositAmount, setDepositAmount] = React.useState('');
  const [ak1111Amount, setAk1111Amount] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState('');
  const [ak1111Price, setAk1111Price] = React.useState<number>(0);
  const [priceLoading, setPriceLoading] = React.useState(false);
  
  // Network detection and switching states
  const [networkModalVisible, setNetworkModalVisible] = React.useState(false);
  const [currentNetwork, setCurrentNetwork] = React.useState<{ chainId: number; name: string } | null>(null);
  const [requiredNetwork, setRequiredNetwork] = React.useState<{ chainId: number; name: string }>(() => {
    const isLive = process.env.NEXT_PUBLIC_ENVIRONMENT === 'live';
    // Check if Base chain IDs are configured, fallback to BSC
    const liveChainId = process.env.NEXT_PUBLIC_CHAIN_ID_BASE_LIVE ? 8453 : 56;
    const testingChainId = process.env.NEXT_PUBLIC_CHAIN_ID_BASE_TESTING ? 84532 : 97;
    
    const config = {
      chainId: isLive ? liveChainId : testingChainId,
      name: isLive 
        ? (process.env.NEXT_PUBLIC_CHAIN_ID_BASE_LIVE ? 'Base Mainnet' : 'BSC Mainnet')
        : (process.env.NEXT_PUBLIC_CHAIN_ID_BASE_TESTING ? 'Base Sepolia Testnet' : 'BSC Testnet')
    };
    
    console.log('[ManageNode] Network Configuration:', {
      environment: process.env.NEXT_PUBLIC_ENVIRONMENT,
      isLive,
      hasBaseConfig: !!process.env.NEXT_PUBLIC_CHAIN_ID_BASE_LIVE,
      requiredNetwork: config
    });
    
    return config;
  });

  const openDeposit = () => setShowDeposit(true);
  const closeDeposit = () => {
    setShowDeposit(false);
    setDepositAmount('');
    setAk1111Amount('');
    setError('');
    setSuccess('');
  };

  // Network Detection Functions
  const detectCurrentNetwork = async (): Promise<{ chainId: number; name: string } | null> => {
    if (typeof window === 'undefined' || !(window as any).ethereum) {
      console.warn('No wallet provider found');
      return null;
    }

    try {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);
      
      const networkNames: Record<number, string> = {
        8453: 'Base Mainnet',
        84532: 'Base Sepolia Testnet',
        1: 'Ethereum Mainnet',
        56: 'BSC Mainnet',
        97: 'BSC Testnet',
        137: 'Polygon Mainnet',
        80001: 'Polygon Mumbai Testnet'
      };

      return {
        chainId,
        name: networkNames[chainId] || `Unknown Network (${chainId})`
      };
    } catch (error) {
      console.error('Failed to detect network:', error);
      return null;
    }
  };

  const isCorrectNetwork = (network: { chainId: number } | null): boolean => {
    return network?.chainId === requiredNetwork.chainId;
  };

  const requestNetworkSwitch = async (): Promise<boolean> => {
    // First try wagmi's switchChain (preferred for WalletConnect / mobile wallets)
    if (switchChain) {
      try {
        // wagmi's switchChain is compatible with many connectors (WalletConnect)
        await switchChain({ chainId: requiredNetwork.chainId as number } as any);
        return true;
      } catch (err) {
        console.warn('[ManageNode] wagmi.switchChain failed, falling back to ethereum.request', err);
        // continue to fallback below
      }
    }
    if (typeof window === 'undefined' || !(window as any).ethereum) {
      return false;
    }

    try {
      const ethereum = (window as any).ethereum;
      const chainIdHex = `0x${requiredNetwork.chainId.toString(16)}`;

      // First try to switch to the network
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainIdHex }],
      });

      return true;
    } catch (switchError: any) {
      // If network doesn't exist, add it
      if (switchError.code === 4902) {
        try {
          const ethereum = (window as any).ethereum;
          
          // Configure network based on chain ID
          let networkConfig;
          switch (requiredNetwork.chainId) {
            case 8453: // Base Mainnet
              networkConfig = {
                chainId: '0x2105',
                chainName: 'Base Mainnet',
                rpcUrls: ['https://mainnet.base.org'],
                nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
                blockExplorerUrls: ['https://basescan.org']
              };
              break;
            case 84532: // Base Sepolia
              networkConfig = {
                chainId: '0x14a34',
                chainName: 'Base Sepolia Testnet',
                rpcUrls: ['https://sepolia.base.org'],
                nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
                blockExplorerUrls: ['https://sepolia.basescan.org']
              };
              break;
            case 56: // BSC Mainnet
              networkConfig = {
                chainId: '0x38',
                chainName: 'BNB Smart Chain',
                rpcUrls: ['https://bsc-dataseed1.binance.org/'],
                nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
                blockExplorerUrls: ['https://bscscan.com']
              };
              break;
            case 97: // BSC Testnet
              networkConfig = {
                chainId: '0x61',
                chainName: 'BSC Testnet',
                rpcUrls: ['https://data-seed-prebsc-1-s1.binance.org:8545/'],
                nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
                blockExplorerUrls: ['https://testnet.bscscan.com']
              };
              break;
            default:
              throw new Error(`Unsupported network: ${requiredNetwork.chainId}`);
          }

          await ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [networkConfig],
          });

          return true;
        } catch (addError) {
          console.error('Failed to add network:', addError);
          return false;
        }
      } else if (switchError.code === 4001) {
        console.log('User rejected network switch');
        return false;
      } else {
        console.error('Failed to switch network:', switchError);
        return false;
      }
    }
  };

  // Check network on wallet events
  React.useEffect(() => {
    if (typeof window === 'undefined' || !(window as any).ethereum) return;

    const checkNetwork = async () => {
      const network = await detectCurrentNetwork();
      setCurrentNetwork(network);
      
      // Auto-hide network modal if correct network is detected
      if (network && isCorrectNetwork(network) && networkModalVisible) {
        setNetworkModalVisible(false);
      }
    };

    // Initial check
    checkNetwork();

    // Listen for network changes with mobile optimization
    const ethereum = (window as any).ethereum;
    const handleChainChanged = () => {
      console.log('Chain changed event detected');
      if (isMobile) {
        // Add longer delay for mobile
        setTimeout(() => {
          checkNetwork();
        }, 2000);
      } else {
        checkNetwork();
      }
    };

    const handleAccountsChanged = () => {
      console.log('Accounts changed event detected');
      if (isMobile) {
        // Add longer delay for mobile
        setTimeout(() => {
          checkNetwork();
        }, 2000);
      } else {
        checkNetwork();
      }
    };

    if (ethereum.on) {
      ethereum.on('chainChanged', handleChainChanged);
      ethereum.on('accountsChanged', handleAccountsChanged);
      
      // Add mobile-specific disconnect handler
      if (isMobile) {
        ethereum.on('disconnect', () => {
          console.log('MetaMask disconnected on mobile');
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        });
      }
    }

    return () => {
      if (ethereum.removeListener) {
        ethereum.removeListener('chainChanged', handleChainChanged);
        ethereum.removeListener('accountsChanged', handleAccountsChanged);
        if (isMobile) {
          ethereum.removeListener('disconnect', () => {});
        }
      }
    };
  }, [networkModalVisible, requiredNetwork.chainId, isMobile]);

  // Show network modal when user tries to deposit on wrong network
  const handleDepositClick = async () => {
    const network = await detectCurrentNetwork();
    
    if (!network || !isCorrectNetwork(network)) {
      setCurrentNetwork(network);
      setNetworkModalVisible(true);
      return;
    }
    
    openDeposit();
  };

  const handleNetworkSwitch = async () => {
    try {
      let success = false;
      
      if (isMobile) {
        // Use mobile-optimized chain switching
        console.log('Using mobile-optimized network switch...');
        success = await mobileSwitchChain(requiredNetwork.chainId.toString(16));
        
        if (success) {
          // Force chain verification for mobile
          setTimeout(async () => {
            await forceChainVerification();
          }, 2000);
        }
      } else {
        // Use regular wagmi switchChain for desktop
        success = await requestNetworkSwitch();
      }
      
      if (success) {
        setNetworkModalVisible(false);
        
        // Check network again to hide banner if switch was successful
        const delay = isMobile ? 3000 : 1000;
        setTimeout(async () => {
          const network = await detectCurrentNetwork();
          setCurrentNetwork(network);
          if (network && isCorrectNetwork(network)) {
            // Network switch successful, open deposit
            openDeposit();
          } else if (isMobile) {
            // Force page reload for mobile if verification fails
            console.log('Mobile: Forcing page reload due to network switch verification failure');
            window.location.reload();
          }
        }, delay);
      } else {
        setError('Failed to switch network. Please switch manually in your wallet.');
      }
    } catch (error) {
      console.error('Network switch error:', error);
      setError('Network switch failed. Please try again or switch manually.');
    }
  };

  const fetchAK1111Price = async () => {
    setPriceLoading(true);
    try {
      const response = await fetch('https://api.dexscreener.com/latest/dex/pairs/base/0x7f85e0c38ba63f7236117472fa71faf655769c8a');
      const data = await response.json();
      const price = parseFloat(data?.pair?.priceUsd || '0');
      if (!isNaN(price) && price > 0) setAk1111Price(price);
      return price;
    } catch (e) {
      console.error('Price fetch failed', e); return 0;
    } finally { setPriceLoading(false); }
  };

  const convertUSDTToAK1111 = (usdtAmount: string, price: number) => {
    const usdt = parseFloat(usdtAmount); if (!usdt || !price) return '0';
    return (usdt / price).toFixed(6);
  };

  const handleUSDTChange = async (value: string) => {
    setDepositAmount(value);
    if (!value || parseFloat(value) <= 0) { setAk1111Amount('0'); return; }
    let px = ak1111Price; if (!px) px = await fetchAK1111Price();
    if (px) setAk1111Amount(convertUSDTToAK1111(value, px));
  };

  const handleMaxClick = async () => {
    if (liveMaxNumeric <= 0) return;
    
    // Calculate remaining capacity based on USD deposited amount
    const remainingUSD = Math.max(0, liveMaxNumeric - totalDepositedUSD);
    
    if (remainingUSD <= CAPACITY_EPS) return;
    
    const maxAmt = String(Number(remainingUSD.toFixed(8)));
    if (!ak1111Price) { await fetchAK1111Price(); }
    await handleUSDTChange(maxAmt); // sets both depositAmount (USDT) and ak1111Amount (converted)
  };

  React.useEffect(() => { if (showDeposit && !ak1111Price) fetchAK1111Price(); }, [showDeposit]);

  const handleDeposit = async () => {
    if (!user && !profileData) { setError('Please login to make a deposit'); return; }
    
    // Check network before proceeding with deposit
    const network = await detectCurrentNetwork();
    if (!network || !isCorrectNetwork(network)) {
      closeDeposit();
      setCurrentNetwork(network);
      setNetworkModalVisible(true);
      return;
    }
    
    const uniqueUserId = getUserId();
    if (!uniqueUserId) { setError('User ID invalid'); return; }

    const usdtAmountNum = parseFloat(depositAmount);
    const ak1111AmountNum = parseFloat(ak1111Amount);
    if (!depositAmount || isNaN(usdtAmountNum) || usdtAmountNum <= 0) { setError('Enter valid amount'); return; }
    if (!ak1111Amount || isNaN(ak1111AmountNum) || ak1111AmountNum <= 0) { setError('AK1111 conversion amount invalid'); return; }
    if (usdtAmountNum > effectiveRemainingCapacityTokens + CAPACITY_EPS) { setError('Amount exceeds remaining capacity'); return; }

    setIsLoading(true); setError(''); setSuccess('');
    try {
      // Show network confirmation message
      setSuccess(`🔗 Processing deposit on ${requiredNetwork.name}...`);
      
      // Transfer AK1111 tokens (use converted AK1111 amount for transfer)
      const transferResult = await takeAllowanceOnly(ak1111Amount);
      let nodeNftAddress = getContractAddress('PURCHASE_NFT') || '0x0000000000000000000000000000000000000000';
      if (isValidEthereumAddress(nftId)) nodeNftAddress = nftId;
      try {
        const tokenId = parseInt(nftId.replace(/[^0-9]/g, '')) || parseInt(orderId) || 1;
        await performDeposit({
          userId: uniqueUserId,
          nodeNft: nodeNftAddress,
            nftTokenId: tokenId,
            token: '0x9efEf74C7f682F58f0d3CEDc59F89D0e7d890831',
            amount: ak1111Amount, // send AK1111 converted amount
        });
      } catch (depErr:any) {
        console.warn('Deposit call failed (after transfer)', depErr);
      }
      // Optimistic update (USD based)
      const newDepositedUSD = totalDepositedUSD + usdtAmountNum;
      let remainingUSD = liveMaxNumeric ? Math.max(0, liveMaxNumeric - newDepositedUSD) : 0;
      let newProgress = liveMaxNumeric ? Math.min(100, (newDepositedUSD / liveMaxNumeric) * 100) : percent;
      if (liveMaxNumeric && remainingUSD <= CAPACITY_EPS) { remainingUSD = 0; newProgress = 100; }
      setOptimistic({ deposited: newDepositedUSD, progress: Number(newProgress.toFixed(2)), remaining: remainingUSD });
      setSuccess(`✅ Deposit successful on ${requiredNetwork.name}`);
      if (onDepositSuccess) { try { await onDepositSuccess(); setTimeout(()=>onDepositSuccess(),1500); } catch(e){ console.warn('Refresh deposits failed', e); } }
      setTimeout(() => {
        closeDeposit();
        window.location.reload();
      }, 2000);
    } catch (e:any) {
      console.error('Deposit failed', e);
      if (e?.message?.includes('exceeds balance')) {
        setError('Insufficient balance for this deposit'); 
      } else if (e?.message?.includes('Please switch to')) {
        setError(e.message);
        closeDeposit();
        setNetworkModalVisible(true);
      } else {
        setError(e?.message || 'Deposit failed');
      }
    } finally { setIsLoading(false); }
  };

  React.useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') closeDeposit(); };
    if (showDeposit) window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [showDeposit]);

  // Add CSS animations for modals
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes slide-left {
        from { transform: translateX(100%); }
        to { transform: translateX(0); }
      }
      @keyframes scale-in {
        from { transform: scale(0.9); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
      .animate-fade-in { animation: fade-in 0.2s ease-out; }
      .animate-slide-left { animation: slide-left 0.3s ease-out; }
      .animate-scale-in { animation: scale-in 0.2s ease-out; }
    `;
    document.head.appendChild(style);
    
    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  return (
    <div className="container mx-auto py-4 px-4 sm:py-6 relative">
      {/* Header with Back */}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h1 className="text-[22px] sm:text-[28px] md:text-[30px] font-bold tracking-[0.3px] text-[#315591]">My Super Nodes</h1>
        <button onClick={() => router.push('/node')} className='text-[#315591] underline text-sm sm:text-base'>Back</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Left Card: Node Info */}
        <div className="lg:col-span-3">
          <div className="flex flex-col bg-white/60 p-4 sm:p-6 gap-4 sm:gap-6 shadow-md border rounded-2xl border-white/30 backdrop-blur-[22.8px]">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8">
              <div className="relative w-40 h-40 sm:w-56 sm:h-56 flex-shrink-0">
                <Image src="/images/node-shield.png" alt="Node Shield" fill className="object-contain" priority />
                <div className="absolute inset-0 flex flex-col justify-center items-center text-center">
                  <span className="font-bold text-white text-[18px] sm:text-[22px] leading-tight drop-shadow-md">{product}</span>
                  <span className="font-semibold text-white text-base sm:text-lg drop-shadow-md">{price}</span>
                  <span className="mt-2 inline-flex items-center gap-1 bg-[#1CAB55] px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold text-white shadow">
                    <span className="w-2 h-2 rounded-full bg-white" /> Active
                  </span>
                </div>
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-xl sm:text-2xl font-bold text-[#315591] mb-2 sm:mb-3">{product}</h2>
                <p className="text-[#6FA8C4] text-[11px] sm:text-[12.5px] mb-4 sm:mb-5 leading-relaxed max-w-xl mx-auto sm:mx-0">
                  By Stepping Into The {product} Super Node Tier, You Are Participating In The Growth Of The Nexora Network.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-5">
                  <div className="text-center">
                    <div className="text-[#315591]/70 text-[10px] sm:text-[11px] mb-1 uppercase font-medium">Max Deposit Amount</div>
                    <div className="font-semibold text-[#315591] text-xs sm:text-sm">{liveMax}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[#315591]/70 text-[10px] sm:text-[11px] mb-1 uppercase font-medium">Node On</div>
                    <div className="font-semibold text-[#315591] text-xs sm:text-sm">{/* Placeholder percentages - customize per product */}5%</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[#315591]/70 text-[10px] sm:text-[11px] mb-1 uppercase font-medium">Node Off</div>
                    <div className="font-semibold text-[#315591] text-xs sm:text-sm">2%</div>
                  </div>
                </div>
                <div className="flex">
                  <div className="px-4 sm:px-6 py-2 sm:py-3 text-center bg-white/70 border border-white/60 text-[#315591] rounded-full text-xs sm:text-sm font-medium hover:bg-white/90 transition-colors w-full shadow-sm">
                    Activate Transaction Mining
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Node Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-4 sm:mt-6">
            {[{ label: 'Node ID', value: nftId }, { label: 'Date Of Purchase', value: dateOfPurchase }, { label: 'Current Amount Deposited', value: liveDeposited }, { label: 'Current Amount USD', value: totalDepositedDisplay }].map(box => (
              <div key={box.label} className="bg-white/60 rounded-2xl p-4 sm:p-5 shadow-md border border-white/30 backdrop-blur-[22.8px] text-center">
                <div className="text-[#315591]/70 text-[10px] sm:text-[11px] mb-1 font-medium uppercase tracking-wide">{box.label}</div>
                <div className="font-semibold text-[#315591] text-xs sm:text-sm break-all">{box.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Card: Deposits */}
        <div className="lg:col-span-1 bg-white/60 rounded-2xl p-4 sm:p-5 shadow-md border border-white/30 backdrop-blur-[22.8px] flex flex-col">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div className="flex w-full h-8 sm:h-10 rounded-full border border-[#315591] overflow-hidden">
              <button className="flex-1 text-[11px] sm:text-[13px] font-semibold bg-[#315591] text-white tracking-wide">Node On</button>
              <button className="flex-1 text-[11px] sm:text-[13px] font-semibold text-[#315591] bg-transparent hover:bg-[#315591]/10 transition-colors">Node Off</button>
            </div>
          </div>

            <div className="mb-4 sm:mb-6">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[#315591] text-[11px] sm:text-[12px] font-semibold">Deposit Capacity</span>
                <span className="font-semibold text-[#315591] text-[11px] sm:text-[12px]">{percent}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/60 border border-white/50 overflow-hidden">
                <div className="h-full bg-[#315591]" style={{ width: `${percent}%` }} />
              </div>
            </div>

            <div className="mb-3 sm:mb-4">
              <label className="block text-[#315591] text-[11px] sm:text-[12px] font-semibold mb-2">Selected Chain</label>
              <div className="relative">
                <select className="w-full text-[#315591] px-3 sm:px-4 h-8 sm:h-10 border border-white/60 rounded-lg appearance-none bg-white/80 font-medium text-xs sm:text-sm">
                  <option>Base</option>
                </select>
                <div className="pointer-events-none absolute right-2 sm:right-3 top-1/2 -translate-y-1/2">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 text-[#315591]/60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>

            <div className="mb-4 sm:mb-6">
              <label className="block text-[#315591] text-[11px] sm:text-[12px] font-semibold mb-2">Selected Coin</label>
              <div className="relative">
                <select className="w-full text-[#315591] px-3 sm:px-4 h-8 sm:h-10 border border-white/60 rounded-lg appearance-none bg-white/80 font-medium text-xs sm:text-sm">
                  <option>AK1111</option>
                </select>
                <div className="pointer-events-none absolute right-2 sm:right-3 top-1/2 -translate-y-1/2">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 text-[#315591]/60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>

            <button 
              onClick={handleDepositClick} 
              disabled={isMaxCapacityReached}
              className="mt-4 sm:mt-6 w-full bg-[#2A4F8B] text-white tracking-wide py-2.5 sm:py-3 rounded-full font-semibold text-xs sm:text-sm shadow hover:bg-[#1f3d6d] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isMaxCapacityReached ? 'Max Capacity Reached' : 'Add Deposit'}
            </button>
        </div>
      </div>

      {/* Deposit History Section */}
      <div className="bg-white/60 rounded-2xl p-4 sm:p-6 shadow-md border border-white/30 backdrop-blur-[22.8px] mb-6 sm:mb-8 mt-4 sm:mt-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-3 sm:mb-4 gap-2">
          <h3 className="text-base sm:text-lg font-bold text-[#315591] tracking-wide">Token Deposit History</h3>
          {/* Debug info - shows filtering criteria */}
          <div className="text-[10px] sm:text-xs text-[#315591]/60 font-mono">
            Filter: NFT={nodeNft || 'none'} | TokenID={manageTokenId || orderId}
          </div>
        </div>
        {/* Removed separate summary table block; now integrated below */}
        {!deposits.length && !summaryList.length && summaryByNFT?.depositCount ? (
          <div className="text-[#315591]/70 text-xs sm:text-sm mb-3 sm:mb-4">No individual deposit records returned yet, but summary shows {summaryByNFT.depositCount} deposits totaling {summaryByNFT.totalDeposited} {liveTokenSymbol}.</div>
        ) : null}
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm">
            <thead>
              {isSummaryMode ? (
                <tr className="border-b border-white/40 text-[#315591]/70 text-[9px] sm:text-[11px] uppercase tracking-wide">
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">Node NFT</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">Total Deposited</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">USD Value</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">Deposits</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">Last Deposit</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">Tokens</th>
                </tr>
              ) : (
                <tr className="border-b border-white/40 text-[#315591]/70 text-[9px] sm:text-[11px] uppercase tracking-wide">
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">Date</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">Amount</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">USD Value</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">Token</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium">Transaction Hash</th>
                </tr>
              )}
            </thead>
            <tbody>
              {isSummaryMode ? (
                summaryList.map(s => (
                  <tr key={s.nodeNft} className="border-b border-white/30 last:border-0">
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#315591] font-mono text-[10px] sm:text-xs break-all">{s.nodeNft}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#315591] font-semibold">{s.totalDeposited}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#315591] font-medium">{s.totalDepositedUSD?.toLocaleString(undefined,{maximumFractionDigits:2})}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#315591] font-medium">{s.depositCount}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#315591] font-medium">{new Date(s.lastDeposit).toLocaleString()}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#315591] font-medium">{(s.tokensUsed||[]).join(', ')}</td>
                  </tr>
                ))
              ) : deposits.length > 0 ? (
                deposits.map(d => (
                  <tr key={d.id} className="border-b border-white/30 last:border-0">
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#315591] font-medium">{new Date(d.timestamp).toLocaleString()}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#315591] font-semibold">{d.amount}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#315591] font-medium">{d.amountUSD}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#315591] font-medium">{d.tokenSymbol}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4">
                      <a 
                        href={`https://basescan.org/tx/${d.transactionHash}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[#315591] hover:text-[#1e3e72] font-mono text-[10px] sm:text-xs break-all underline hover:no-underline transition-colors"
                      >
                        {d.transactionHash.slice(0, 10)}...{d.transactionHash.slice(-6)}
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="border-b border-white/30 last:border-0">
                  <td colSpan={5} className="py-4 sm:py-6 px-2 sm:px-4 text-center text-[#315591]/60">No deposits yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Operations Explanation (unchanged) */}
      <div className="bg-transparent rounded-2xl p-4 sm:p-6 mb-8 sm:mb-10">
        <h3 className="text-[18px] sm:text-[22px] font-bold text-[#315591] mb-4 sm:mb-5">Nexora Super Node Operations</h3>
        <div className="space-y-3 sm:space-y-5 text-[11px] sm:text-[13px] leading-relaxed text-[#315591]">
          <p>When You Activate Your Nexora Super Node And Set It To ON, You Are Enabling Transaction Mining Within The Nexora Network...</p>
          <p>The Coin You Deposit Into Your Node — Whether ULX Or NX1111 — Will Also Be The Coin Your Node Mines.</p>
          <ul className="list-disc pl-4 sm:pl-5 space-y-1">
            <li>Your Deposited Amount Begins Generating Monthly Rewards Based On Your Node Tier.</li>
            <li>Rewards Are Compiled Monthly And Continue To Accrue For A 10-Year Period.</li>
            <li>At The End Of Each Year You May Withdraw Up To 10% Of Your Total Accumulated Rewards.</li>
            <li>Initial Deposit Is Locked For The Full 10-Year Mining Cycle.</li>
          </ul>
        </div>
      </div>

      {/* Deposit Drawer Overlay */}
      {showDeposit && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={closeDeposit} className="absolute inset-0 bg-[#0A2540]/40 backdrop-blur-md animate-fade-in" />
          <div className="relative w-full max-w-[95vw] sm:max-w-[480px] h-full bg-white/65 backdrop-blur-2xl shadow-[0_20px_60px_-10px_rgba(25,55,109,0.35)] border-l border-white/50 overflow-y-auto animate-slide-left flex flex-col">
            <div className="px-4 sm:px-8 pt-4 sm:pt-7 pb-2">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="relative w-12 h-12 sm:w-16 sm:h-16 flex-shrink-0">
                  <Image src="/images/node-shield.png" alt="Shield" fill className="object-contain" />
                </div>
                <div className="flex-1">
                  <h2 className="text-[18px] sm:text-[22px] md:text-[24px] font-bold tracking-[0.2px] text-[#315591] leading-tight">Complete AK1111 Deposit</h2>
                  <p className="text-[11px] sm:text-[13px] font-medium text-[#315591]/70 mt-[2px]">{product} Node <span className="font-normal">Node ID: {nftId}</span></p>
                </div>
                <button onClick={closeDeposit} aria-label="Close" className="text-[#315591]/60 hover:text-[#315591] transition-colors text-xl leading-none mt-1 p-1">×</button>
              </div>
            </div>
            <div className="px-4 sm:px-8 pt-4 pb-6 space-y-4 sm:space-y-5 text-xs sm:text-sm flex-1">
              <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-200/50">
                <div className="text-[10px] sm:text-[11px] font-semibold text-[#315591]/70 uppercase tracking-wide mb-1">Current User</div>
                <div className="text-[11px] sm:text-[13px] text-[#315591] font-medium">
                  {profileData?.username || user?.username || 'Unknown User'}
                  <span className="text-[#315591]/60 font-normal ml-2 break-all">(uniqueUserId: {profileData?.uniqueUserId || user?.uniqueUserId || 'N/A'})</span>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] sm:text-[13px] font-semibold text-[#315591]">Node Type</label>
                <div className="h-9 sm:h-11 rounded-xl bg-white/70 border border-white/60 px-3 sm:px-4 flex items-center text-[#315591] text-[12px] sm:text-[14px] font-medium shadow-sm select-none">{product}</div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] sm:text-[13px] font-semibold text-[#315591]">Maximum Deposit Amount</label>
                <input defaultValue={liveMax} className="h-9 sm:h-11 w-full rounded-xl bg-white/70 border border-[#1C4E9E] focus:ring-2 focus:ring-[#315591]/30 outline-none px-3 sm:px-4 text-[#315591] text-[12px] sm:text-[14px] font-medium shadow-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] sm:text-[13px] font-semibold text-[#315591]">Current Deposit Amount</label>
                <div className="h-9 sm:h-11 rounded-xl bg-white/70 border border-white/60 px-3 sm:px-4 flex items-center text-[#315591] text-[12px] sm:text-[14px] font-medium shadow-sm select-none">{totalDepositedUSD.toLocaleString(undefined,{maximumFractionDigits:2})} USDT</div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] sm:text-[13px] font-semibold text-[#315591]">Amount Remaining</label>
                <div className="h-9 sm:h-11 rounded-xl bg-gradient-to-r from-[#315591]/20 via-white/60 to-white/30 border border-white/60 px-3 sm:px-4 flex items-center justify-between text-[#315591] text-[12px] sm:text-[14px] font-medium shadow-sm select-none">
                  <span>{remainingCapacity}</span>
                </div>
              </div>
              <div className="space-y-3 pt-1">
                <div className="flex items-center h-9 sm:h-11 rounded-xl bg-white/70 border border-white/60 px-3 shadow-sm">
                  <div className="flex items-center gap-1.5 pr-3 border-r border-[#315591]/15 text-[#315591] text-[11px] sm:text-[13px] font-semibold select-none">
                    <div className='inline-block w-4 h-4 sm:w-5 sm:h-5 rounded-full'>
                      <img src="/images/usdt.png" alt="USDT" />
                    </div>
                    USDT
                  </div>
                  <input type="number" placeholder="Enter Amount" value={depositAmount} onChange={(e) => handleUSDTChange(e.target.value)} className="flex-1 bg-transparent outline-none px-2 sm:px-3 text-[#315591] placeholder-[#315591]/35 text-[12px] sm:text-[14px]" />
                  <button type="button" onClick={handleMaxClick} className="ml-2 px-2 sm:px-3 py-1 rounded-full bg-[#315591]/10 hover:bg-[#315591]/20 text-[10px] sm:text-[11px] font-semibold text-[#315591] leading-none">Max</button>
                </div>
                <div className="flex items-center h-9 sm:h-11 rounded-xl bg-white/70 border border-white/60 px-3 shadow-sm">
                  <div className="flex items-center gap-1.5 pr-3 border-r border-[#315591]/15 text-[#315591] text-[11px] sm:text-[13px] font-semibold select-none">
                    <div className='inline-block w-4 h-4 sm:w-5 sm:h-5 rounded-full'>
                      <img src="/images/asash.png" alt="AK1111" />
                    </div>
                    AK1111
                  </div>
                  <span className="px-2 sm:px-3 text-[#315591] text-[12px] sm:text-[14px] font-medium">{ak1111Amount || '0'}</span>
                </div>
              </div>
              <div className="rounded-xl bg-transparent text-[10px] sm:text-[12px] leading-relaxed">
                <p className="text-[#D94C3D] font-bold mb-1">Important:</p>
                <p className="text-[#D94C3D] font-medium">Ensure your wallet has enough USDT to complete the deposit.</p>
              </div>
              {error && (<div className="rounded-xl bg-red-50 border border-red-200 p-3 text-[10px] sm:text-[12px] text-red-600">{error}</div>)}
              {success && (<div className="rounded-xl bg-green-50 border border-green-200 p-3 text-[10px] sm:text-[12px] text-green-600">{success}</div>)}
            </div>
            <div className="px-4 sm:px-8 pb-6 sm:pb-8 mt-auto">
              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleDeposit} 
                  disabled={isLoading || !depositAmount || isMaxCapacityReached || parseFloat(depositAmount) > (effectiveRemainingCapacityTokens + CAPACITY_EPS)} 
                  className="w-full h-10 sm:h-12 rounded-full bg-[#2A4F8B] hover:bg-[#1e3e72] disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold text-[12px] sm:text-[14px] tracking-wide shadow-md shadow-[#1e3e72]/30 transition-colors"
                >
                  {isLoading ? 'Processing...' : isMaxCapacityReached ? 'Max Capacity Reached' : 'Deposit'}
                </button>
                {isMaxCapacityReached && (
                  <p className="text-[#D94C3D] text-[10px] sm:text-[11px] text-center font-medium">This node has reached its maximum deposit capacity.</p>
                )}
                {!isMaxCapacityReached && parseFloat(depositAmount) > (effectiveRemainingCapacityTokens + CAPACITY_EPS) && depositAmount && (
                  <p className="text-[#D94C3D] text-[10px] sm:text-[11px] text-center font-medium">Amount exceeds remaining capacity of {effectiveRemainingCapacityTokens.toFixed(2)} USDT.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Network Warning Modal */}
      {networkModalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div onClick={() => setNetworkModalVisible(false)} className="absolute inset-0 bg-[#0A2540]/60 backdrop-blur-md animate-fade-in" />
          <div className="relative bg-white/95 backdrop-blur-xl shadow-2xl border border-white/50 rounded-3xl p-6 sm:p-8 m-4 max-w-md w-full animate-scale-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#315591]">Network Switch Required</h3>
                  <p className="text-sm text-[#315591]/70">Wrong network detected</p>
                </div>
              </div>
              <button 
                onClick={() => setNetworkModalVisible(false)}
                className="text-[#315591]/50 hover:text-[#315591] transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Network Info */}
            <div className="space-y-4 mb-6">
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  <span className="text-sm font-medium text-red-800">Current Network</span>
                </div>
                <p className="text-red-700 font-mono text-sm">
                  {currentNetwork?.name || 'Unknown Network'} 
                  {currentNetwork?.chainId && ` (${currentNetwork.chainId})`}
                </p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium text-green-800">Required Network</span>
                </div>
                <p className="text-green-700 font-mono text-sm">
                  {requiredNetwork.name} ({requiredNetwork.chainId})
                </p>
              </div>
            </div>

            {/* Environment Badge */}
            <div className="mb-6">
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                process.env.NEXT_PUBLIC_ENVIRONMENT === 'live' 
                  ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                  : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
              }`}>
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  process.env.NEXT_PUBLIC_ENVIRONMENT === 'live' ? 'bg-blue-500' : 'bg-yellow-500'
                }`}></div>
                {process.env.NEXT_PUBLIC_ENVIRONMENT === 'live' ? 'Production Mode' : 'Testing Mode'}
              </div>
            </div>

            {/* Message */}
            <div className="mb-6">
              <p className="text-[#315591] text-sm leading-relaxed">
                To proceed with your deposit, you need to switch to <strong>{requiredNetwork.name}</strong>. 
                This ensures your transaction is processed on the correct blockchain network.
              </p>
            </div>

            {/* Mobile MetaMask Tips */}
            {isMobile && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="text-blue-700 text-sm">
                  <strong>📱 Mobile MetaMask Tips:</strong>
                  <ul className="mt-2 space-y-1 text-xs">
                    <li>• After switching networks, the page will automatically reload</li>
                    <li>• If switching fails, try the "Reset Connection" button below</li>
                    <li>• Ensure MetaMask app is open and connected</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-3">
              <div className="flex gap-3">
                <button
                  onClick={() => setNetworkModalVisible(false)}
                  className="flex-1 px-4 py-2.5 border border-[#315591]/30 text-[#315591] rounded-xl font-medium text-sm hover:bg-[#315591]/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleNetworkSwitch}
                  className="flex-1 px-4 py-2.5 bg-[#315591] text-white rounded-xl font-medium text-sm hover:bg-[#2A4F8B] transition-colors shadow-sm"
                >
                  {isMobile ? 'Switch Network (Mobile)' : 'Switch Network'}
                </button>
              </div>
              
              {/* Mobile-specific reset button */}
              {isMobile && (
                <button
                  onClick={clearProviderState}
                  className="w-full px-4 py-2 bg-yellow-500 text-white rounded-xl font-medium text-sm hover:bg-yellow-600 transition-colors"
                >
                  🔄 Reset MetaMask Connection
                </button>
              )}
            </div>

            {/* Help Text */}
            <p className="text-xs text-[#315591]/60 text-center mt-4">
              If the switch fails, please change network manually in your wallet
            </p>
          </div>
        </div>
      )}

      {/* Persistent Network Warning Banner - Centered */}
      {currentNetwork && !isCorrectNetwork(currentNetwork) && !networkModalVisible && (
        <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none">
          <div className="bg-orange-100 border-2 border-orange-300 rounded-2xl p-4 shadow-2xl backdrop-blur-sm max-w-md w-full mx-4 pointer-events-auto">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-orange-500 animate-pulse"></div>
                <span className="text-orange-800 text-sm font-bold">
                  Network Switch Required
                </span>
              </div>
              <button
                onClick={() => setNetworkModalVisible(true)}
                className="text-orange-600 hover:text-orange-800 text-sm font-medium underline"
              >
                Fix Now
              </button>
            </div>
            <div className="text-orange-700 text-xs mb-3">
              <div className="flex items-center justify-between">
                <span>Current: <strong>{currentNetwork.name}</strong></span>
                <span>Required: <strong>{requiredNetwork.name}</strong></span>
              </div>
            </div>
            <div className="text-orange-600 text-xs text-center">
              Please switch to the correct network to make deposits
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageNode;
