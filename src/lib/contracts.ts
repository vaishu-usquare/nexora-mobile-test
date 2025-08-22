import { CURRENT_ENVIRONMENT } from '@/config/api';
// Mainnet ABIs
import usdtMainnetABI from '../abis/usdtABI.json';
import backOfficeMainnetABI from '../abis/backOfficeSubscriptionABI.json';
import purchaseMainnetABI from '../abis/PurchaseNftABI.json';
import nodeDepositABI from '../abis/NodeDepositeABI.json'; // NEW
// Testnet ABIs
import usdtTestnetABI from '../test-abis/testusdtABI.json';
import backOfficeTestnetABI from '../test-abis/testbackOfficeSubscriptionABI.json';
import purchaseTestABI from '../test-abis/shield_test/testPurchaseNFTCoantractABI.json';

const isLive = CURRENT_ENVIRONMENT === 'live';

const pick = (live: string | undefined, testing: string | undefined) =>
  (isLive ? live : testing) || '';

// Contract addresses from env with safe fallbacks (mainnet only)
export const CONTRACT_ADDRESSES = {
  USDT: pick(
    process.env.NEXT_PUBLIC_USDT_ADDRESS_LIVE,
    process.env.NEXT_PUBLIC_USDT_ADDRESS_TESTING
  ) || (isLive ? '0x55d398326f99059ff775485246999027b3197955' : ''),
  BACKOFFICE_SUBSCRIPTION: pick(
    process.env.NEXT_PUBLIC_BACKOFFICE_ADDRESS_LIVE,
    process.env.NEXT_PUBLIC_BACKOFFICE_ADDRESS_TESTING
  ) || (isLive ? '0x524aD3790532CbD40876067eDd92f18Da06885d8' : ''),
  // Shield Purchase contract (PurchaseNFTContract)
  PURCHASE_NFT: pick(
    process.env.NEXT_PUBLIC_PURCHASE_NFT_ADDRESS_LIVE,
    process.env.NEXT_PUBLIC_PURCHASE_NFT_ADDRESS_TESTING
  ) || (isLive ? '' : '0xb25fB6aCDE1a69d8516260A25ef53db4CBe5dC33'),
  NODE_DEPOSIT: pick( // NEW
    process.env.NEXT_PUBLIC_NODE_DEPOSIT_ADDRESS_LIVE,
    process.env.NEXT_PUBLIC_NODE_DEPOSIT_ADDRESS_TESTING
  ) || (isLive ? '0xd5f539a20443b8ce1ec787466d7235a1c6df8c69' : '0x881Efac364f825A9c8c7C9a9351C470132670Da9'),
  // Shield Payment token (test ERC20 for testnet)
  
  // USDT: pick(
  //   process.env.NEXT_PUBLIC_USDT_LIVE,
  //   process.env.NEXT_PUBLIC_USDT_TESTING
  // ) || (isLive ? '' : '0x5692121416966869cc166edA9Aacee295e5B3649'),
} as const;

// Optional chain overrides for Base (testnet/mainnet) without refactor
const CHAIN_OVERRIDES: Record<number, Partial<typeof CONTRACT_ADDRESSES>> = {
  84532: { // Base Sepolia testnet
    USDT: process.env.NEXT_PUBLIC_USDT_ADDRESS_BASE_TESTING || '0x9efEf74C7f682F58f0d3CEDc59F89D0e7d890831',
    NODE_DEPOSIT: process.env.NEXT_PUBLIC_NODE_DEPOSIT_ADDRESS_TESTING || '0x881Efac364f825A9c8c7C9a9351C470132670Da9'
  },
  8453: { // Base mainnet
    USDT: process.env.NEXT_PUBLIC_USDT_ADDRESS_BASE_LIVE || '0x54b659832f59c24ceC0E4A2Cd193377F1BCEfc3c',
    NODE_DEPOSIT: process.env.NEXT_PUBLIC_NODE_DEPOSIT_ADDRESS_LIVE || '0xd5f539a20443b8ce1ec787466d7235a1c6df8c69'
  }
};

// Function to get current chain ID dynamically
export function getCurrentChainId(): number {
  if (typeof window !== 'undefined' && (window as any).ethereum) {
    // Try to get chain ID from wallet if available
    try {
      const chainId = parseInt((window as any).ethereum.chainId, 16);
      if (chainId) return chainId;
    } catch {}
  }
  // Fallback to config
  return NETWORK_CONFIG.CHAIN_ID;
}

export function getContractAddress(key: keyof typeof CONTRACT_ADDRESSES) {
  const currentChainId = getCurrentChainId();
  const override = CHAIN_OVERRIDES[currentChainId];
  return (override && override[key]) || CONTRACT_ADDRESSES[key];
}

// Contract ABIs chosen by environment
export const CONTRACT_ABIS = {
  USDT: isLive ? (usdtMainnetABI as any) : (usdtTestnetABI as any),
  BACKOFFICE_SUBSCRIPTION: isLive ? (backOfficeMainnetABI as any) : (backOfficeTestnetABI as any),
  // Purchase contract ABI (testnet)
  PURCHASE_NFT: purchaseTestABI as any,
  NODE_DEPOSIT: nodeDepositABI as any, // NEW
} as const;

// Package types mapping
export const PACKAGE_TYPES = {
  ONE_YEAR: 0,
  THREE_YEAR: 1,
  FIVE_YEAR: 2,
} as const;

// USDT amounts for each package (in USDT, will be converted to wei)
export const PACKAGE_AMOUNTS = {
  [PACKAGE_TYPES.ONE_YEAR]: 49,
  [PACKAGE_TYPES.THREE_YEAR]: 99,
  [PACKAGE_TYPES.FIVE_YEAR]: 149,
} as const;

// Network configuration (env-driven, with BSC defaults)
export const NETWORK_CONFIG = {
  CHAIN_ID: Number(
    pick(process.env.NEXT_PUBLIC_CHAIN_ID_LIVE, process.env.NEXT_PUBLIC_CHAIN_ID_TESTING) ||
      (isLive ? '56' : '97')
  ),
  RPC_URL:
    pick(process.env.NEXT_PUBLIC_RPC_URL_LIVE, process.env.NEXT_PUBLIC_RPC_URL_TESTING) ||
    (isLive ? 'https://bsc-dataseed1.binance.org/' : 'https://data-seed-prebsc-1-s1.binance.org:8545/'),
  EXPLORER_URL:
    pick(
      process.env.NEXT_PUBLIC_EXPLORER_URL_LIVE,
      process.env.NEXT_PUBLIC_EXPLORER_URL_TESTING
    ) || (isLive ? 'https://bscscan.com' : 'https://testnet.bscscan.com'),
} as const;

export const NETWORK_LABEL = isLive ? 'BSC Mainnet' : 'BSC Testnet';

// Optional: log missing config during development
export function assertEnvConfig() {
  if (process.env.NODE_ENV !== 'development') return;
  const missing: string[] = [];
  if (!getContractAddress('USDT')) missing.push('USDT');
  if (!getContractAddress('BACKOFFICE_SUBSCRIPTION')) missing.push('BACKOFFICE_SUBSCRIPTION');
  if (!getContractAddress('PURCHASE_NFT')) missing.push('PURCHASE_NFT');
  if (!getContractAddress('NODE_DEPOSIT')) missing.push('NODE_DEPOSIT');
  if (missing.length) {
    console.warn(`[ENV:${CURRENT_ENVIRONMENT}] Missing contract addresses: ${missing.join(', ')}`);
  }
}