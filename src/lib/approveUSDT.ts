import { ethers } from 'ethers';
import { getConnectedSigner } from './getSigner';
import { CONTRACT_ADDRESSES, CONTRACT_ABIS } from './contracts';
import { type WalletClient } from 'viem';

export interface ApproveUSDTOptions {
  amount: string | number; // Amount in USDT (will be converted to wei)
  spenderAddress?: string; // Defaults to backoffice contract address
  walletClient?: WalletClient; // Optional wallet client to use
}

export async function approveUSDT(options: ApproveUSDTOptions): Promise<ethers.ContractTransactionResponse> {
  const { amount, spenderAddress = CONTRACT_ADDRESSES.BACKOFFICE_SUBSCRIPTION, walletClient } = options;
  
  try {
    // Get the wallet client - use provided one or get from getSigner
    let client = walletClient;
    if (!client) {
      const signer = await getConnectedSigner();
      if (!signer) {
        throw new Error('No wallet connected');
      }
      client = signer;
    }

    // Convert wallet client to ethers provider and signer
    const provider = new ethers.BrowserProvider(client);
    const signer = await provider.getSigner();

    // Create USDT contract instance
    const usdtContract = new ethers.Contract(
      CONTRACT_ADDRESSES.USDT,
      CONTRACT_ABIS.USDT,
      signer
    );

    // Convert amount to wei (USDT has 18 decimals)
    const amountInWei = ethers.parseUnits(amount.toString(), 18);

    console.log(`Approving ${amount} USDT (${amountInWei} wei) for spender: ${spenderAddress}`);

    // Call approve function
    const transaction = await usdtContract.approve(spenderAddress, amountInWei);
    
    console.log('Approval transaction sent:', transaction.hash);
    
    return transaction;
  } catch (error) {
    console.error('Error approving USDT:', error);
    throw error;
  }
}

// Convenience function for approving specific amounts
export async function approveUSDTForPackage(packageType: 0 | 1 | 2, walletClient?: WalletClient): Promise<ethers.ContractTransactionResponse> {
  const amounts = {
    0: 49, // 1 year
    1: 99, // 3 year
    2: 149, // 5 year
  };
  
  return approveUSDT({ amount: amounts[packageType], walletClient });
} 