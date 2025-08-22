'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { ethers } from 'ethers';
import { useAccount, useConnect, useWriteContract, useReadContract, usePublicClient, useDisconnect } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { useToast } from '@/components/common/ToastContainer';
import { CONTRACT_ABIS, CONTRACT_ADDRESSES, NETWORK_LABEL } from '@/lib/contracts';
import { decodeErrorResult } from 'viem';
import useProfile from '@/hooks/useProfile';
import { getUserData } from '@/utils/storage';

// Datasets per term
export const packagesByTerm: Record<string, { name: string; price: string; on: string; off: string; max: string }[]> = {
  '10': [
    { name: 'Creator', price: '100,000 USDT', on: '15.00%', off: '7.00%', max: '1,000,000 USDT' },
    { name: 'Nirvana', price: '50,000 USDT', on: '13.00%', off: '5.00%', max: '500,000 USDT' },
    { name: 'Genesis', price: '30,000 USDT', on: '12.00%', off: '5.00%', max: '300,000 USDT' },
    { name: 'Elite', price: '15,000 USDT', on: '10.00%', off: '4.00%', max: '75,000 USDT' },
    { name: 'Royal', price: '10,000 USDT', on: '9.00%', off: '3.50%', max: '50,000 USDT' },
    { name: 'Ultra', price: '6,000 USDT', on: '8.00%', off: '3.00%', max: '30,000 USDT' },
    { name: 'Pro', price: '2,500 USDT', on: '6.00%', off: '3.00%', max: '12,500 USDT' },
    { name: 'Advanced', price: '750 USDT', on: '6.00%', off: '2.00%', max: '3,750 USDT' },
    { name: 'Standard', price: '250 USDT', on: '5.00%', off: '2.00%', max: '1,250 USDT' },
    { name: 'Basic', price: '50 USDT', on: '5.00%', off: '2.00%', max: '250 USDT' },
  ],
  '5': [
    { name: 'Creator', price: '125,000 USDT', on: '12.00%', off: '5.00%', max: '1,000,000 USDT' },
    { name: 'Nirvana', price: '60,000 USDT', on: '10.00%', off: '4.00%', max: '500,000 USDT' },
    { name: 'Genesis', price: '45,000 USDT', on: '9.50%', off: '4.00%', max: '300,000 USDT' },
    { name: 'Elite', price: '17,500 USDT', on: '9.00%', off: '3.50%', max: '75,000 USDT' },
    { name: 'Royal', price: '13,500 USDT', on: '8.00%', off: '3.00%', max: '50,000 USDT' },
    { name: 'Ultra', price: '10,000 USDT', on: '7.00%', off: '2.70%', max: '30,000 USDT' },
    { name: 'Pro', price: '5,000 USDT', on: '5.50%', off: '2.50%', max: '12,500 USDT' },
    { name: 'Advanced', price: '2,000 USDT', on: '5.00%', off: '2.00%', max: '3,750 USDT' },
    { name: 'Standard', price: '600 USDT', on: '4.00%', off: '2.00%', max: '1,250 USDT' },
    { name: 'Basic', price: '150 USDT', on: '4.00%', off: '2.00%', max: '250 USDT' },
  ],
  '2.5': [
    { name: 'Creator', price: '150,000 USDT', on: '10.00%', off: '4.00%', max: '1,000,000 USDT' },
    { name: 'Nirvana', price: '70,000 USDT', on: '9.00%', off: '3.50%', max: '500,000 USDT' },
    { name: 'Genesis', price: '55,000 USDT', on: '8.50%', off: '3.50%', max: '300,000 USDT' },
    { name: 'Elite', price: '20,000 USDT', on: '7.50%', off: '3.00%', max: '75,000 USDT' },
    { name: 'Royal', price: '16,000 USDT', on: '6.50%', off: '3.00%', max: '50,000 USDT' },
    { name: 'Ultra', price: '12,000 USDT', on: '6.00%', off: '2.50%', max: '30,000 USDT' },
    { name: 'Pro', price: '7,500 USDT', on: '5.50%', off: '2.00%', max: '12,500 USDT' },
    { name: 'Advanced', price: '3,000 USDT', on: '5.00%', off: '2.00%', max: '3,750 USDT' },
    { name: 'Standard', price: '1,000 USDT', on: '4.00%', off: '2.00%', max: '1,250 USDT' },
    { name: 'Basic', price: '300 USDT', on: '4.00%', off: '1.50%', max: '250 USDT' },
  ],
};

type NodePackage = {
  name: string;
  price: string;
  on: string;
  off: string;
  max: string;
};

// Utility map for contract Product enum and buy function names
const PRODUCT_MAP: Record<string, { product?: number; method: string }> = {
  'Creator': { product: 0, method: 'buyCreator' },
  'Nirvana': { product: 1, method: 'buyNirvana' },
  'Genesis': { product: 2, method: 'buyGenesis' },
  'Elite': { product: 3, method: 'buyElite' },
  'Royal': { product: 4, method: 'buyRoyal' },
  'Ultra': { product: 5, method: 'buyUltra' },
  'Pro': { product: 6, method: 'buyPro' },
  'Advanced': { product: 7, method: 'buyAdvanced' },
  'Standard': { product: 8, method: 'buyStandard' },
  'Basic': { product: 9, method: 'buyBasic' },
};

export default function GuardianNodes() {
  const [selected, setSelected] = useState<NodePackage | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  const [term, setTerm] = useState<'10' | '5' | '2.5'>('10');

  const { address, isConnected, chainId } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const publicClient = usePublicClient();
  const { showError, showSuccess, showInfo } = useToast();
  const { profileData } = useProfile();

  // Fetch on-chain price for the selected product (USDT price field from mapping price[product].usdt)
  const productIndex = useMemo(() => (selected ? PRODUCT_MAP[selected.name]?.product : undefined), [selected]);

  const { data: onChainPrice } = useReadContract({
    abi: CONTRACT_ABIS.PURCHASE_NFT as any,
    address: CONTRACT_ADDRESSES.PURCHASE_NFT as `0x${string}`,
    functionName: 'getPrice',
    args: productIndex !== undefined ? [BigInt(productIndex), CONTRACT_ADDRESSES.USDT as `0x${string}`] : undefined,
    query: { enabled: Boolean(selected && CONTRACT_ADDRESSES.PURCHASE_NFT && CONTRACT_ADDRESSES.USDT) },
  }) as { data: bigint | undefined };

  // Read payment token metadata for correct formatting
  const { data: usdtDecimals } = useReadContract({
    abi: CONTRACT_ABIS.USDT as any,
    address: CONTRACT_ADDRESSES.USDT as `0x${string}`,
    functionName: 'decimals',
    args: [],
  }) as { data: number | undefined };

  const { data: usdtSymbol } = useReadContract({
    abi: CONTRACT_ABIS.USDT as any,
    address: CONTRACT_ADDRESSES.USDT as `0x${string}`,
    functionName: 'symbol',
    args: [],
  }) as { data: string | undefined };

  // Format the price consistently: 100,000 USDT
  const priceFormatted = useMemo(() => {
    const decimals = typeof usdtDecimals === 'number' ? usdtDecimals : 18;
    const symbol = (usdtSymbol || 'USDT').toUpperCase();

    if (onChainPrice) {
      const num = Number(ethers.formatUnits(onChainPrice, decimals));
      return `${new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(num)} ${symbol}`;
    }

    // Fallback to the static dataset string
    const numeric = selected?.price ? Number((selected.price || '').replace(/[^0-9.]/g, '')) : 0;
    if (!numeric) return '';
    return `${new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(numeric)} ${symbol}`;
  }, [onChainPrice, selected?.price, usdtDecimals, usdtSymbol]);

  const handleOpen = (pkg: NodePackage) => {
    setSelected(pkg);
    setTimeout(() => setIsVisible(true), 50);
  };

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => setSelected(null), 300);
  };

  const activeBtn = 'bg-[#315591] text-white';
  const inactiveBtn = 'bg-white text-[#315591]';
  const packages = packagesByTerm[term];

  // Dev-only: comprehensive console diagnostics for mapping and contract
  useEffect(() => {
    // Only run in development to avoid noisy logs in production
    if (typeof window === 'undefined') return;
    if (process.env.NODE_ENV !== 'development') return;
    if (!publicClient || !CONTRACT_ADDRESSES.PURCHASE_NFT || !CONTRACT_ABIS?.PURCHASE_NFT) return;

    (async () => {
      console.groupCollapsed('[Shield Debug] Contract and Mapping Check');
      try {
        console.log('Network/Addresses', {
          chainId,
          PURCHASE_NFT: CONTRACT_ADDRESSES.PURCHASE_NFT,
          USDT: CONTRACT_ADDRESSES.USDT,
        });

        // Check datasets vs PRODUCT_MAP
        const datasetNames = Array.from(
          new Set([
            ...packagesByTerm['10'].map(p => p.name),
            ...packagesByTerm['5'].map(p => p.name),
            ...packagesByTerm['2.5'].map(p => p.name),
          ])
        );
        const mapNames = Object.keys(PRODUCT_MAP);
        const missingInMap = datasetNames.filter(n => !mapNames.includes(n));
        const extraInMap = mapNames.filter(n => !datasetNames.includes(n));
        console.log('Names Check', { datasetNames, mapNames, missingInMap, extraInMap });

        // Token metadata
        let tokenDecimals = 18;
        let tokenSymbol = 'TOKEN';
        try {
          const [dec, sym] = await Promise.all([
            publicClient.readContract({
              abi: CONTRACT_ABIS.USDT as any,
              address: CONTRACT_ADDRESSES.USDT as `0x${string}`,
              functionName: 'decimals',
              args: [],
            }) as Promise<number>,
            publicClient.readContract({
              abi: CONTRACT_ABIS.USDT as any,
              address: CONTRACT_ADDRESSES.USDT as `0x${string}`,
              functionName: 'symbol',
              args: [],
            }) as Promise<string>,
          ]);
          if (typeof dec === 'number') tokenDecimals = dec;
          if (typeof sym === 'string') tokenSymbol = sym;
        } catch (e) {
          console.warn('Token metadata fetch failed, assuming 18 decimals', e);
        }
        console.log('Payment Token', { tokenDecimals, tokenSymbol });

        // Contract flags
        try {
          const saleEnabled = (await publicClient.readContract({
            abi: CONTRACT_ABIS.PURCHASE_NFT as any,
            address: CONTRACT_ADDRESSES.PURCHASE_NFT as `0x${string}`,
            functionName: 'saleEnabled',
            args: [],
          })) as boolean;
          console.log('saleEnabled:', saleEnabled);
        } catch (e) {
          console.warn('saleEnabled read failed', e);
        }

        // ABI function existence check
        const iface = new ethers.Interface(CONTRACT_ABIS.PURCHASE_NFT as any);
        const methodCheck = Object.entries(PRODUCT_MAP).map(([name, { method }]) => {
          try {
            const f = iface.getFunction(method as string);
            return { name, method, ok: !!f };
          } catch {
            return { name, method, ok: false };
          }
        });
        console.table(methodCheck);

        // For each product, fetch nftOf, mapping price tuple, and getPrice(token)
        for (const [name, { product }] of Object.entries(PRODUCT_MAP)) {
          if (product === undefined) continue;
          try {
            const [nft, mappingPrice, tokenPrice] = await Promise.all([
              publicClient.readContract({
                abi: CONTRACT_ABIS.PURCHASE_NFT as any,
                address: CONTRACT_ADDRESSES.PURCHASE_NFT as `0x${string}`,
                functionName: 'nftOf',
                args: [BigInt(product)],
              }) as Promise<string>,
              publicClient.readContract({
                abi: CONTRACT_ABIS.PURCHASE_NFT as any,
                address: CONTRACT_ADDRESSES.PURCHASE_NFT as `0x${string}`,
                functionName: 'price',
                args: [BigInt(product)],
              }) as Promise<any>,
              publicClient.readContract({
                abi: CONTRACT_ABIS.PURCHASE_NFT as any,
                address: CONTRACT_ADDRESSES.PURCHASE_NFT as `0x${string}`,
                functionName: 'getPrice',
                args: [BigInt(product), CONTRACT_ADDRESSES.USDT as `0x${string}`],
              }) as Promise<bigint>,
            ]);

            const usdt = mappingPrice?.usdt ?? mappingPrice?.[0];
            const usdc = mappingPrice?.usdc ?? mappingPrice?.[1];
            const formattedToken = tokenPrice ? ethers.formatUnits(tokenPrice, tokenDecimals) : '0';

            console.log(`[Product:${product}] ${name}`, {
              nft,
              mappingPrice: {
                usdt: typeof usdt === 'bigint' ? ethers.formatUnits(usdt, tokenDecimals) : String(usdt),
                usdc: typeof usdc === 'bigint' ? ethers.formatUnits(usdc, tokenDecimals) : String(usdc),
              },
              getPriceForToken: `${formattedToken} ${tokenSymbol}`,
            });
          } catch (e) {
            console.warn(`Price/NFT fetch failed for product ${product} (${name})`, e);
          }
        }
      } catch (e) {
        console.error('[Shield Debug] Failed', e);
      } finally {
        console.groupEnd();
      }
    })();
  }, [publicClient, chainId]);

  async function ensureWallet() {
    // If not connected, stop the flow and let caller show the error
    if (!isConnected) {
      throw new Error('Please connect your wallet first');
    }
    // Optional: verify chain
    if (chainId && chainId !== 97) {
      showInfo(`Please switch to ${NETWORK_LABEL}`);
    }
  }

  function logRpcError(prefix: string, err: any) {
    const raw = {
      message: err?.message,
      code: err?.code,
      shortMessage: err?.shortMessage,
      details: err?.details,
      data: err?.data,
      cause: err?.cause,
    };
    console.error(`${prefix} RPC Error:`, raw);
  }

  async function decodeRevertFromHash(hash: `0x${string}`) {
    if (!publicClient) return null;
    try {
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status === 'reverted') {
        const tx = await publicClient.getTransaction({ hash });
        try {
          // Trigger a call at the same block to capture revert data
          await publicClient.call({
            to: tx.to as `0x${string}`,
            data: tx.input as `0x${string}`,
            account: tx.from as `0x${string}`,
            blockNumber: receipt.blockNumber,
          });
        } catch (err: any) {
          const data: string | undefined = (err?.data?.data || err?.data || err?.cause?.data) as string | undefined;
          if (typeof data === 'string' && data.startsWith('0x')) {
            try {
              const decoded = decodeErrorResult({ abi: CONTRACT_ABIS.PURCHASE_NFT as any, data: data as `0x${string}` });
              console.error('Decoded revert (custom error):', decoded);
              return { type: 'custom', decoded } as const;
            } catch {}
            // Try generic Error(string)
            try {
              if (data.startsWith('0x08c379a0')) {
                const reason = new ethers.AbiCoder().decode(['string'], ('0x' + data.slice(10)) as `0x${string}`);
                console.error('Decoded revert (Error(string)):', reason?.[0]);
                return { type: 'reason', reason: reason?.[0] as string } as const;
              }
            } catch {}
          }
          logRpcError('Revert decode failed', err);
        }
        return { type: 'reverted' } as const;
      }
      return { type: receipt.status } as const;
    } catch (e) {
      logRpcError('Receipt fetch failed', e);
      return null;
    }
  }

  async function approveIfNeeded(spender: string, amount: bigint) {
    if (!publicClient || !address) throw new Error('No client');
    try {
      const allowance: bigint = (await publicClient.readContract({
        abi: CONTRACT_ABIS.USDT as any,
        address: CONTRACT_ADDRESSES.USDT as `0x${string}`,
        functionName: 'allowance',
        args: [address as `0x${string}`, spender as `0x${string}`],
      })) as unknown as bigint;
      console.log('Current allowance:', allowance.toString(), 'for spender:', spender);
      if (allowance < amount) {
        let hash: `0x${string}` | null = null;
        try {
          hash = (await (window as any).ethereum?.request({
            method: 'eth_sendTransaction',
            params: [
              {
                from: address,
                to: CONTRACT_ADDRESSES.USDT,
                data: new ethers.Interface(CONTRACT_ABIS.USDT as any).encodeFunctionData('approve', [spender, amount]),
              },
            ],
          })) as `0x${string}`;
        } catch (err) {
          logRpcError('Approve send failed', err);
          throw err;
        }
        if (!hash) throw new Error('Approval failed to send');
        console.info('Approve tx sent:', hash);
        try {
          const r = await publicClient.waitForTransactionReceipt({ hash });
          console.info('Approve receipt:', { status: r.status, gasUsed: r.gasUsed?.toString?.(), block: r.blockNumber?.toString?.() });
          if (r.status === 'reverted') {
            await decodeRevertFromHash(hash);
            throw new Error('Approval reverted');
          }
        } catch (err) {
          logRpcError('Approve receipt wait failed', err);
          throw err;
        }
        showInfo('Approve confirmed');
      }
    } catch (e) {
      console.error('Approval error details:', e);
      throw e;
    }
    console.log('Required amount:', amount.toString());

  }

  async function handleBuy() {
    try {
      if (!selected) return;

      // Resolve numeric userId from profile/localStorage
      const stored = getUserData() || {} as any;
      const candidates: Array<string | number | undefined> = [
        (profileData as any)?.id,
        (profileData as any)?.user_id,
        (profileData as any)?._id,
        profileData?.uniqueUserId,
        stored?.id,
        stored?.user_id,
        stored?._id,
      ];
      const firstNumeric = candidates.find(v => typeof v === 'number' || (typeof v === 'string' && /^\d+$/.test(v.trim())));
      if (!firstNumeric) {
        console.error('User ID resolution failed. Observed IDs:', {
          profile_id: (profileData as any)?.id,
          profile_user_id: (profileData as any)?.user_id,
          profile__id: (profileData as any)?._id,
          uniqueUserId: profileData?.uniqueUserId,
          stored_id: stored?.id,
          stored_user_id: stored?.user_id,
          stored__id: stored?._id,
        });
        showError('Your user id is not numeric. Contact support.');
        return;
      }
      const userId = BigInt(String(firstNumeric).trim());

      await ensureWallet();
      if (!productIndex && productIndex !== 0) throw new Error('Invalid product');
      if (!isAgreed) {
        showError('Please accept the disclaimer');
        return;
      }
      if (!CONTRACT_ADDRESSES.PURCHASE_NFT) throw new Error('Purchase contract not configured');

      // Get price from chain if available
      const amount: bigint = onChainPrice ?? ethers.parseUnits((selected.price.split(' ')[0] || '0').replace(/,/g, ''), (usdtDecimals ?? 18));
      console.log('Resolved amount:', amount.toString());
      console.log('selectedprice amount:', selected.price.toString());
      console.log('onChainPrice amount:', onChainPrice?.toString());

      // --- USDT balance check ---
      if (!publicClient || !address) throw new Error('No client');
      let usdtBalance: bigint = BigInt(0);
      try {
        usdtBalance = (await publicClient.readContract({
          abi: CONTRACT_ABIS.USDT as any,
          address: CONTRACT_ADDRESSES.USDT as `0x${string}`,
          functionName: 'balanceOf',
          args: [address as `0x${string}`],
        })) as unknown as bigint;
      } catch (e) {
        console.error('USDT balance fetch failed', e);
        showError('Could not fetch your USDT balance.');
        return;
      }
      if (usdtBalance < amount) {
        showError('Insufficient USDT balance for this purchase.');
        return;
      }
      // --- End USDT balance check ---

      // Approve payment token to Purchase contract
      await approveIfNeeded(CONTRACT_ADDRESSES.PURCHASE_NFT, amount);

      // Build tx data for buy<Package>
      const m = PRODUCT_MAP[selected.name]?.method;
      if (!m) throw new Error('Unsupported package');
      const iface = new ethers.Interface(CONTRACT_ABIS.PURCHASE_NFT as any);
      const data = iface.encodeFunctionData(m as keyof never as string, [
        userId,
        CONTRACT_ADDRESSES.USDT,
        BigInt(1),
      ]);

      const txParams = {
        from: address,
        to: CONTRACT_ADDRESSES.PURCHASE_NFT,
        data,
      } as any;

      let txHash: `0x${string}`;
      try {
        txHash = (await (window as any).ethereum.request({ method: 'eth_sendTransaction', params: [txParams] })) as `0x${string}`;
      } catch (err) {
        logRpcError('Purchase send failed', err);
        throw err;
      }
      console.info('Purchase tx sent:', txHash, { userId: userId.toString(), productIndex, token: CONTRACT_ADDRESSES.USDT });

      // Wait and diagnose
      const receipt = await publicClient!.waitForTransactionReceipt({ hash: txHash });
      console.info('Purchase receipt:', { status: receipt.status, gasUsed: receipt.gasUsed?.toString?.(), block: receipt.blockNumber?.toString?.() });
      if (receipt.status === 'reverted') {
        await decodeRevertFromHash(txHash);
        throw new Error('Purchase reverted');
      }

      showSuccess('Transaction sent: ' + txHash.slice(0, 10) + '...');
      handleClose();
    } catch (e: any) {
      logRpcError('Purchase failed', e);
      showError(e?.message || 'Purchase failed');
    }
  }

  return (
    <div className="pb-10 ">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-[#315591] text-center md:text-left">
          Guardian Nodes Packages
        </h2>

        <div className="flex gap-2 mb-6 md:mb-0 pr-4">
          <button onClick={() => setTerm('10')} className={`${term==='10'?activeBtn:inactiveBtn} px-4 py-1 rounded-full text-sm transition`}>10 Years</button>
          <button onClick={() => setTerm('5')} className={`${term==='5'?activeBtn:inactiveBtn} px-4 py-1 rounded-full text-sm transition`}>5 Years</button>
            <button onClick={() => setTerm('2.5')} className={`${term==='2.5'?activeBtn:inactiveBtn} px-4 py-1 rounded-full text-sm transition`}>2.5 Years</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mx-auto">
        {packages.map((pkg) => (
          <div key={pkg.name} className="flex flex-col items-center text-white text-sm">
            <div className="relative">
              <Image
                src={`/images/shields/${pkg.name}.png`}
                alt={pkg.name}
                width={400}
                height={400}
                className="object-contain"
              />
              <div className={`absolute inset-0 flex flex-col justify-center items-center px-2 text-center w-full max-w-[230px] max-h-[250px] left-0 bottom-0 top-0 right-0 m-auto ${
                ['Pro', 'Advanced', 'Standard', 'Basic'].includes(pkg.name) ? 'pt-0' : 'pt-[90px]'
              }`}>
                <div className="mb-2">
                  <h3 className="font-bold text-[24px] text-white">{pkg.name}</h3>
                  <p className="text-[18px]  text-white font-semibold">{pkg.price}</p>
                </div>
                <p className="text-[16px] leading-tight flex justify-between w-full mb-2">
                  <strong className="block">Node ON</strong> <strong className="block">{pkg.on}</strong>
                </p>
                <p className="text-[16px] leading-tight flex justify-between w-full mb-1">
                  <strong className="block">Node OFF</strong> <strong className="block">{pkg.off}</strong>
                </p>
                <div className="mb-4 w-full border-t border-white" />
                <p className="text-[16px] leading-tight flex justify-between w-full">
                  <strong className="block">Max. Deposit</strong> <strong className="block">{pkg.max}</strong>
                </p>
                <button
                  onClick={() => handleOpen(pkg)}
                  className="cursor-pointer bg-[rgba(197,193,204,0.325)] text-white font-semibold px-4 py-1.5 mt-1 rounded-full text-[16px] shadow-[0px_4px_10px_0px_#00000066] border border-white/40 backdrop-blur-[22.8px] transition"
                >
                  Buy {pkg.name} Nodes
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/10 backdrop-blur-sm flex items-start justify-center pt-24 z-50 overflow-auto">
          <div
            className={`bg-white/40 rounded-xl p-6 max-w-md w-full shadow-[0_5px_10px_#00000066] relative text-center transform transition-all duration-500 ease-out ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0'
              }`}
            style={{ backdropFilter: 'blur(22.8px)' }}
          >
            <button
              onClick={handleClose}
              className="absolute top-2 left-3 text-2xl font-bold text-gray-400 hover:text-gray-600"
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M14.0002 25.6666C20.4168 25.6666 25.6668 20.4166 25.6668 13.9999C25.6668 7.58325 20.4168 2.33325 14.0002 2.33325C7.5835 2.33325 2.3335 7.58325 2.3335 13.9999C2.3335 20.4166 7.5835 25.6666 14.0002 25.6666Z"
                  stroke="#315591"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M10.6982 17.3016L17.3016 10.6982"
                  stroke="#315591"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M17.3016 17.3016L10.6982 10.6982"
                  stroke="#315591"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <h3 className="text-[#1f3c78] font-bold text-lg mb-4">SELECTED PACKAGE:</h3>
            <div className="relative mb-4">
              <Image
                src={`/images/shields/${selected.name}.png`}
                alt={selected.name}
                width={400}
                height={400}
                className="mx-auto mb-2"
              />
              <div className="absolute top-0 left-0 right-0 bottom-0 flex flex-col items-center justify-center text-center drop-shadow-[0_5px_10px_#00000066]">
                <p className="text-white font-semibold mb-1 text-[24px]">{selected.name}</p>
                <p className="text-white font-semibold mb-1 text-[16px]">{selected.price}</p>
              </div>
            </div>

            <p className="text-[#1f3c78] font-semibold text-start text-[16px] mb-2">Select the USDT network & create a package order.</p>

            <div className="text-left mb-4">
              <label className="text-[#1f3c78] font-semibold text-sm mb-1 block">Payment Amount</label>
              <div className="relative">
                <input
                  type="text"
                  value={priceFormatted}
                  readOnly
                  className="w-full rounded-full px-4 py-2 text-center text-[#ffffff] font-semibold bg-white/30 placeholder-white/70 outline-none"
                />
              </div>
            </div>

            <div className="text-left mb-4">
              {/* <label className="text-[#1f3c78] font-semibold text-sm mb-1 block">Selected Blockchain</label> */}
              {/* <button className="w-full text-center cursor-pointer rounded-full px-4 py-2 bg-[#1f3c78] text-white font-semibold text-sm flex items-center justify-center">
                Pay With USDT
              </button> */}
            </div>

            <div className="bg-white/20 p-3 rounded-xl mb-4 text-start">
              <p className="text-red-600 font-bold text-sm mb-1">Important:</p>
              <p className="text-red-400 text-xs">
                You are sending USDT token! If the payment will be made to the wrong destination address or by using the wrong network, it cannot be refunded! Double-check the payment details before confirming the transaction.
              </p>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <div
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => setIsAgreed(!isAgreed)}
              >
                <div className={`w-5 h-5 border-2 border-[#1f3c78] rounded-full flex items-center justify-center transition-all duration-200 ${
                  isAgreed ? 'bg-[#1f3c78]' : 'bg-transparent'
                }`}>
                  <svg
                    className={`w-3 h-3 transition-opacity duration-200 ${
                      isAgreed ? 'opacity-100' : 'opacity-0'
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M5 13l4 4L19 7"
                      stroke="white"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span className="text-[#1f3c78] text-sm font-medium">
                  I understand and I want to see the wallet address.
                </span>
              </div>
            </div>

            <button onClick={handleBuy} disabled={!isAgreed} className="bg-[#315591] text-white px-6 py-2 rounded-full font-semibold text-sm transition disabled:opacity-50">
              Pay With USDT
            </button>
          </div>
        </div>

      )}
    </div>
  );
}
