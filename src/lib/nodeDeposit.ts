import { ethers } from 'ethers';
import { getContractAddress } from './contracts';
import { CURRENT_ENVIRONMENT } from '@/config/api';

// ERC20 ABI for USDT operations
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
] as const;

// Node Deposit ABI (simplified for deposit operations)
const NODE_DEPOSIT_ABI = [
  'function deposit(uint256 userId, address nodeNft, uint256 nftTokenId, address token, uint256 amount) returns (bool)',
  'function tokenlist(address token) view returns (bool)',
  'function paused() view returns (bool)',
  'function whitelistToken(address token) returns (bool)',
  'function owner() view returns (address)',
  'function currentDepositId() view returns (uint256)',
] as const;

// Dynamic network configuration based on environment
const isLive = CURRENT_ENVIRONMENT === 'live';

// Network configuration for mainnet vs testnet
const NETWORK_CONFIG = {
  chainId: isLive ? 8453 : 84532, // Base mainnet vs Base Sepolia
  chainName: isLive ? 'Base' : 'Base Sepolia',
  rpcUrl: isLive ? 'https://mainnet.base.org' : 'https://sepolia.base.org',
  blockExplorer: isLive ? 'https://basescan.org' : 'https://sepolia.basescan.org',
  chainIdHex: isLive ? '0x2105' : '0x14a34',
};

// Get USDT contract address from configuration
function getUsdtAddress(): string {
  return getContractAddress('USDT');
}

// Get Node Deposit contract address from configuration
function getNodeDepositAddress(): string {
  return getContractAddress('NODE_DEPOSIT');
}

// Simple in‑memory cache to avoid multiple eth_requestAccounts calls in one session
let cachedProvider: ethers.BrowserProvider | null = null;
let cachedSigner: any | null = null;
let cachedChainId: number | null = null;

async function getSigner() {
  if (typeof window === 'undefined') throw new Error('Client side only');
  const anyWin = window as any;
  if (!anyWin.ethereum) throw new Error('No wallet provider found');

  // Reuse cached signer if chain still correct
  if (cachedSigner && cachedProvider && cachedChainId === NETWORK_CONFIG.chainId) {
    return cachedSigner;
  }

  try {
    // Use eth_accounts first (non‑interactive)
    let accounts: string[] = await anyWin.ethereum.request({ method: 'eth_accounts' });
    if (!accounts || accounts.length === 0) {
      try {
        accounts = await anyWin.ethereum.request({ method: 'eth_requestAccounts' });
      } catch (reqErr: any) {
        if (reqErr?.code === -32002) {
          throw new Error('Wallet connection already pending. Please open your wallet and approve the request.');
        }
        throw reqErr;
      }
    }

    cachedProvider = new ethers.BrowserProvider(anyWin.ethereum);
    const network = await cachedProvider.getNetwork();
    const chainId = Number(network.chainId);

    if (chainId !== NETWORK_CONFIG.chainId) {
      try {
        await anyWin.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: NETWORK_CONFIG.chainIdHex }],
        });
      } catch (switchError: any) {
        if (switchError.code === 4902) {
          await anyWin.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: NETWORK_CONFIG.chainIdHex,
              chainName: NETWORK_CONFIG.chainName,
              rpcUrls: [NETWORK_CONFIG.rpcUrl],
              nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
              blockExplorerUrls: [NETWORK_CONFIG.blockExplorer]
            }],
          });
        } else if (switchError.code === -32002) {
          throw new Error('Network switch request pending in wallet. Approve or reject it first.');
        } else {
          throw new Error(`Please switch to ${NETWORK_CONFIG.chainName} network in your wallet.`);
        }
      }
      // Recreate provider after switch
      cachedProvider = new ethers.BrowserProvider(anyWin.ethereum);
    }

    cachedSigner = await cachedProvider.getSigner();
    cachedChainId = NETWORK_CONFIG.chainId;
    return cachedSigner;
  } catch (error: any) {
    console.error('❌ Error getting signer:', error);
    if (error.code === 4001) throw new Error('User rejected the connection request');
    throw error.message ? new Error(error.message) : error;
  }
}

export interface DepositParams {
  userId: bigint | number;           // Backend user ID
  nodeNft: string;                   // Node NFT contract address
  nftTokenId: bigint | number;       // NFT Token ID
  token: string;                     // ERC20 token to deposit
  amount: string;                    // Human amount (e.g. '100')
  skipApprove?: boolean;             // If true, will not auto-approve
}

export interface DepositResult {
  approveTxHash?: string;
  depositTxHash: string;
}

export interface ApprovalResult {
  txHash: string;
  isApprovalNeeded: boolean;
}

// Step 1: Direct Token Transfer (No approval needed)
export async function takeAllowance(params: { token: string; amount: string }): Promise<ApprovalResult> {
  try {
    const { amount } = params;
    console.log('💰 Performing direct token transfer:', amount);
    
    const signer = await getSigner();
    console.log('✅ Signer obtained successfully');
    const userAddress = await signer.getAddress();
    console.log('👤 User address:', userAddress);

    // Use dynamic token address from configuration
    const tokenAddress = getUsdtAddress();
    console.log(`🔧 Using ${isLive ? 'mainnet' : 'testnet'} USDT address:`, tokenAddress);

    // Create token contract instance
    const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, signer);
    console.log('📋 Token contract created:', tokenAddress);
    
    // Use 18 decimals (standard for most tokens)
    const decimals = 18;
    const amountWei = ethers.parseUnits(amount, decimals);
    console.log('💎 Amount in wei:', amountWei.toString());

    // Get node deposit address from configuration
    const nodeDepositAddress = getNodeDepositAddress();
    console.log('🏪 Node deposit contract:', nodeDepositAddress);

    // Direct token transfer to node deposit contract
    console.log('🚀 Performing direct token transfer...');
    const transferTx = await tokenContract.transfer(nodeDepositAddress, amountWei);
    console.log('📝 Transfer transaction submitted:', transferTx.hash);
    await transferTx.wait();
    console.log('✅ Direct transfer confirmed');
    
    return { txHash: transferTx.hash, isApprovalNeeded: false };
  } catch (error: any) {
    console.error('❌ Error in direct transfer:', error);
    throw new Error(`Failed to process direct transfer: ${error.message}`);
  }
}

// Step 2: Direct Deposit (No approval needed)
export async function performDeposit(params: DepositParams): Promise<string> {
  const { userId, nodeNft, nftTokenId, amount } = params;
  
  // Validate parameters
  if (!userId || userId <= 0) {
    throw new Error(`Invalid user ID: ${userId}. Must be a positive number.`);
  }
  
  if (!nodeNft || !ethers.isAddress(nodeNft)) {
    throw new Error(`Invalid node NFT address: ${nodeNft}. Must be a valid Ethereum address.`);
  }
  
  if (nftTokenId === undefined || nftTokenId === null || nftTokenId < 0) {
    throw new Error(`Invalid NFT token ID: ${nftTokenId}. Must be a non-negative number.`);
  }
  
  if (!amount || parseFloat(amount) <= 0) {
    throw new Error(`Invalid amount: ${amount}. Must be a positive number.`);
  }
  
  const signer = await getSigner();

  // Use dynamic addresses from configuration
  const tokenAddress = getUsdtAddress();
  const nodeDepositAddress = getNodeDepositAddress();

  console.log('🏗️ Performing direct deposit with params:', {
    userId: userId.toString(),
    nodeNft,
    nftTokenId: nftTokenId.toString(),
    token: tokenAddress,
    amount,
    environment: isLive ? 'mainnet' : 'testnet'
  });

  // Create contract instances
  const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, signer);
  const nodeDepositContract = new ethers.Contract(
    nodeDepositAddress,
    NODE_DEPOSIT_ABI,
    signer
  );

  // Use 18 decimals
  const decimals = 18;
  const amountWei = ethers.parseUnits(amount, decimals);
  console.log('💎 Deposit amount in wei:', amountWei.toString());

  // Perform direct deposit call
  const tx = await nodeDepositContract.deposit(BigInt(userId), nodeNft, BigInt(nftTokenId), tokenAddress, amountWei);
  console.log('📝 Deposit transaction submitted:', tx.hash);
  
  await tx.wait();
  console.log('✅ Deposit confirmed');

  return tx.hash;
}

// Helper function to get Base Sepolia USDT for compatibility (deprecated - use getContractAddress instead)
export function getBaseSepoliaUsdtAddress(): string {
  return getUsdtAddress();
}

// Simple version for testing - Direct transfer
export async function takeAllowanceOnly(amount: string): Promise<ApprovalResult> {
  // Approve Node Deposit contract to spend AK1111 tokens
  const { ethers } = await import('ethers');
  // Use hardcoded AK1111 address (update if needed)
  const ak1111Address = '0x54b659832f59c24ceC0E4A2Cd193377F1BCEfc3c';
  const nodeDepositAddress = getNodeDepositAddress();
  const provider = new ethers.BrowserProvider((window as any).ethereum);
  const signer = await provider.getSigner();
  const ak1111 = new ethers.Contract(ak1111Address, ERC20_ABI, signer);
  const decimals = await ak1111.decimals();
  const parsedAmount = ethers.parseUnits(amount, decimals);
  const tx = await ak1111.approve(nodeDepositAddress, parsedAmount);
  await tx.wait();
  return { txHash: tx.hash, isApprovalNeeded: false };
}
