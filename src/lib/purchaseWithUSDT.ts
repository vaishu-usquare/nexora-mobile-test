import { ethers } from 'ethers';
import { getConnectedSigner } from './getSigner';
import { CONTRACT_ADDRESSES, CONTRACT_ABIS, NETWORK_LABEL } from './contracts';
import { type WalletClient } from 'viem';

export interface PurchaseWithUSDTOptions {
  uniqueId: string;
  packageType: 0 | 1 | 2; // 0 = 1 year, 1 = 3 year, 2 = 5 year
  usdtAmount: string | number; // Amount in USDT (will be converted to wei)
  walletClient?: WalletClient; // Optional wallet client to use
}

export async function purchaseWithUSDT(options: PurchaseWithUSDTOptions): Promise<ethers.ContractTransactionResponse> {
  const { uniqueId, packageType, usdtAmount, walletClient } = options;
  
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
    const userAddress = await signer.getAddress();

    // Check if USDT contract exists
    const usdtCode = await provider.getCode(CONTRACT_ADDRESSES.USDT);
    if (usdtCode === '0x') {
      throw new Error(`USDT contract not found at address ${CONTRACT_ADDRESSES.USDT}. Please check if you're on the correct network (${NETWORK_LABEL}).`);
    }

    // Check USDT balance first
    const usdtContract = new ethers.Contract(
      CONTRACT_ADDRESSES.USDT,
      CONTRACT_ABIS.USDT,
      provider
    );

    try {
      const balance = await usdtContract.balanceOf(userAddress);
      const requiredAmount = ethers.parseUnits(usdtAmount.toString(), 18);

      if (balance < requiredAmount) {
        throw new Error(`Insufficient USDT balance. Required: ${ethers.formatUnits(requiredAmount, 18)} USDT, Available: ${ethers.formatUnits(balance, 18)} USDT`);
      }

      // Check USDT allowance
      const allowance = await usdtContract.allowance(userAddress, CONTRACT_ADDRESSES.BACKOFFICE_SUBSCRIPTION);
      
      if (allowance < requiredAmount) {
        throw new Error(`Insufficient USDT allowance. Required: ${ethers.formatUnits(requiredAmount, 18)} USDT, Allowed: ${ethers.formatUnits(allowance, 18)} USDT. Please approve USDT first.`);
      }

      // Create BackOffice Subscription contract instance
      const backOfficeContract = new ethers.Contract(
        CONTRACT_ADDRESSES.BACKOFFICE_SUBSCRIPTION,
        CONTRACT_ABIS.BACKOFFICE_SUBSCRIPTION,
        signer
      );

      console.log(`Purchasing subscription with USDT:`, {
        uniqueId,
        packageType,
        usdtAmount,
        amountInWei: requiredAmount.toString(),
        userAddress,
        allowance: ethers.formatUnits(allowance, 18),
        balance: ethers.formatUnits(balance, 18)
      });

      // Call purchaseWithUSDT function
      const transaction = await backOfficeContract.purchaseWithUSDT(
        uniqueId,
        packageType,
        requiredAmount
      );
      
      console.log('Purchase transaction sent:', transaction.hash);
      
      return transaction;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes('could not decode result data')) {
        throw new Error(`USDT contract error. Please check if you're on ${NETWORK_LABEL} and the contract address is correct.`);
      }
      throw error;
    }
  } catch (error) {
    console.error('Error purchasing with USDT:', error);
    throw error;
  }
}

// Convenience function for purchasing specific packages
export async function purchasePackage(uniqueId: string, packageType: 0 | 1 | 2, walletClient?: WalletClient): Promise<ethers.ContractTransactionResponse> {
  const amounts = {
    0: 49, // 1 year
    1: 99, // 3 year
    2: 149, // 5 year
  };
  
  return purchaseWithUSDT({
    uniqueId,
    packageType,
    usdtAmount: amounts[packageType],
    walletClient
  });
}

// Function to check if user has sufficient allowance
export async function checkUSDTAllowance(userAddress: string, amount: string | number, walletClient?: WalletClient): Promise<boolean> {
  try {
    let client = walletClient;
    if (!client) {
      const signer = await getConnectedSigner();
      if (!signer) {
        throw new Error('No wallet connected');
      }
      client = signer;
    }

    const provider = new ethers.BrowserProvider(client);
    const usdtContract = new ethers.Contract(
      CONTRACT_ADDRESSES.USDT,
      CONTRACT_ABIS.USDT,
      provider
    );

    const allowance = await usdtContract.allowance(userAddress, CONTRACT_ADDRESSES.BACKOFFICE_SUBSCRIPTION);
    const requiredAmount = ethers.parseUnits(amount.toString(), 18);

    return allowance >= requiredAmount;
  } catch (error) {
    console.error('Error checking USDT allowance:', error);
    return false;
  }
}