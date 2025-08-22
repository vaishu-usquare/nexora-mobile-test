'use client';

import React, { useEffect, useState, useCallback } from 'react';
import ManageNode from '@/components/Shield/ManageNode';
import { getAuthToken } from '@/utils/storage';
import { getContractAddress } from '@/lib/contracts';
import { API_BASE_URL } from '@/config/api';

interface PageProps {
  params: Promise<{
    orderId: string;
  }>;
}

interface DepositItem {
  id: string;
  depositId: number;
  nodeNft: string;
  nftTokenId: number;
  amount: string; // raw token amount (already human readable per sample)
  tokenSymbol: string;
  amountUSD: number;
  transactionHash: string;
  timestamp: string;
  currentTotalDeposited: string;
  currentTotalDepositedUSD: number;
  maxDepositLimit?: number;
  depositCapacityPercentage: number;
  remainingCapacity?: number;
  totalDeposits: number;
}

interface DepositsSummaryOverall { totalDeposited: string; totalDepositedUSD: number; totalTransactions: number; uniqueNFTsWithDeposits: number; uniqueTokensUsed: number; }
interface DepositsSummaryByNFT { nodeNft: string; totalDeposited: string; totalDepositedUSD: number; depositCount: number; lastDeposit: string; tokensUsed: string[]; }

interface NodeData {
  id: string;
  orderId: string;
  product: string;
  manageTokenId: number;
  maxDeposit?: string;
  summaryByNFT?: { totalDeposited?: string; depositCount?: number };
  nodeNft?: string;
  price?: string;
  dateOfPurchase?: string;
  nftId?: string;
  status?: string;
  amountMinted?: number;
  progress?: number;
  [key: string]: unknown;
}

const NodeManagePage: React.FC<PageProps> = ({ params }) => {
  const { orderId } = React.use(params);
  const [data, setData] = useState<NodeData | null>(null);
  const [deposits, setDeposits] = useState<DepositItem[]>([]);
  const [summaryList, setSummaryList] = useState<DepositsSummaryByNFT[]>([]);
  const [loading, setLoading] = useState(true);

  // Load base node data from localStorage (mapped purchases)
  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('superNodesMapped') : null;
      if (raw) {
        const list = JSON.parse(raw) as NodeData[];
        const found = list.find(n => String(n.manageTokenId) === orderId || (n.manageTokenId && orderId && String(n.manageTokenId) === orderId));
        if (found) setData(found);
      }
    } catch (e) { console.warn('Lookup failed', e); }
  }, [orderId]);

  const fetchDeposits = useCallback(async () => {
    if (!data?.manageTokenId) { setLoading(false); return; }
    try {
      const token = getAuthToken();
      if (!token) { setLoading(false); return; }
      setLoading(true);

      // Ensure nodeNft address is set (fallback to configured PURCHASE_NFT)
      let nodeNftAddr = (data.nodeNft && data.nodeNft !== 'undefined') ? data.nodeNft : (getContractAddress('PURCHASE_NFT') || '');
      if (!nodeNftAddr) { console.warn('No nodeNft address available'); }

      // --- New API call: dashboard endpoint (replaces previous /api/deposits/my) ---
      const dashboardRes = await fetch(`${API_BASE_URL}/deposits/dashboard`, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
      });
      if (!dashboardRes.ok) throw new Error('Failed dashboard deposits');
      const dashboardJson: any = await dashboardRes.json();

      // recentActivity list from new API
      const activity: any[] = dashboardJson?.data?.recentActivity || [];
      const nftCollection: any[] = dashboardJson?.data?.nftCollection || [];

      console.log('[Debug] API Data:', {
        activityCount: activity.length,
        nftCollectionCount: nftCollection.length,
        targetOrderId: orderId,
        targetManageTokenId: data.manageTokenId
      });

      // First, try to find the specific NFT in the collection to get the correct contract and tokenId
      let targetNft: any = null;
      
      // Primary search: exact token ID match
      targetNft = nftCollection.find(nft => {
        const tokenIdFromRange = nft.tokenRange?.replace('#', '') || String(nft.nftId);
        return String(tokenIdFromRange) === String(data.manageTokenId) || 
               String(nft.nftId) === String(data.manageTokenId);
      });
      
      // Fallback search: by product type if no exact match found
      if (!targetNft && data.product) {
        targetNft = nftCollection.find(nft => 
          nft.product && data.product && 
          nft.product.toLowerCase() === data.product.toLowerCase()
        );
      }

      console.log('[Debug] Target NFT found:', targetNft);
      console.log('[Debug] Searching criteria:', {
        manageTokenId: data.manageTokenId,
        product: data.product
      });

      // Filter activity - now we'll be more flexible with the filtering
      const filtered = activity.filter(a => {
        // Match by nftTokenId primarily (this is the most reliable identifier)
        const tokenIdMatches = a.nftTokenId !== undefined && data.manageTokenId !== undefined &&
          String(a.nftTokenId) === String(data.manageTokenId);
        
        console.log('[Debug] Checking activity:', {
          activityTokenId: a.nftTokenId,
          targetTokenId: data.manageTokenId,
          tokenIdMatches,
          activityNodeNft: a.nodeNft
        });
        
        return tokenIdMatches;
      });
      
      console.log(`[Deposits] Total activity: ${activity.length}, Filtered for tokenId ${data.manageTokenId}: ${filtered.length}`);
      
      // If we found a matching NFT in the collection, update the nodeNft address
      if (targetNft) {
        console.log(`[Debug] Using NFT from collection - Contract: ${targetNft.nftContract}, TokenId: ${targetNft.nftId}`);
        // Update nodeNftAddr to the correct contract address from the API
        nodeNftAddr = targetNft.nftContract;
      }
      
      // Debug log to help troubleshoot filtering
      if (filtered.length === 0 && activity.length > 0) {
        console.log('[Deposits] No matches found. Looking for:', { 
          nftTokenId: data.manageTokenId,
          availableActivity: activity.map(a => ({
            nftTokenId: a.nftTokenId,
            nodeNft: a.nodeNft
          }))
        });
      }

      // Sort ascending by timestamp for cumulative calculation
      filtered.sort((a,b)=> new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

      // Parse max deposit numeric from existing data (string like "250 USDT")
      // Always prioritize the static value from SuperNodesList.tsx over any API data
      const maxNumeric = (() => { 
        const m = (data.maxDeposit || '').replace(/,/g,'').match(/\d+(?:\.\d+)?/); 
        const staticValue = m ? Number(m[0]) : 0;
        console.log('[Debug] Static maxDeposit parsing:', {
          originalMaxDeposit: data.maxDeposit,
          parsedValue: staticValue,
          productType: data.product
        });
        return staticValue;
      })();

      let runningUSD = 0;
      const mapped: DepositItem[] = filtered.map((a, idx) => {
        const amountNum = Number(a.amount) || 0;
        const amountUSD = a.amountUSD || 0;
        runningUSD += amountUSD; // Use USD value for running total
        const progressVal = maxNumeric ? Math.min(100, (runningUSD / maxNumeric) * 100) : 0;
        return {
          id: a.id || `${idx}`,
          depositId: a.depositId ?? (idx + 1),
          nodeNft: a.nodeNft || nodeNftAddr,
          nftTokenId: a.nftTokenId ?? Number(data.manageTokenId),
          amount: String(a.amount ?? '0'),
          tokenSymbol: a.tokenSymbol || 'USDT',
          amountUSD: a.amountUSD ?? 0,
          transactionHash: a.transactionHash || '',
          timestamp: a.timestamp || '',
          currentTotalDeposited: String(amountNum), // Keep individual amounts
          currentTotalDepositedUSD: runningUSD, // Cumulative USD value
          maxDepositLimit: maxNumeric || undefined,
          depositCapacityPercentage: progressVal,
          remainingCapacity: maxNumeric ? (maxNumeric - runningUSD) : undefined,
          totalDeposits: idx + 1,
        };
      });

      // For display we want newest first (descending)
      mapped.sort((a,b)=> new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setDeposits(mapped);

      // Build simple summary list grouped by nodeNft (matching previous shape) only if none provided by API
      if (!dashboardJson?.data?.summary?.byNFT) {
        const byNFTMap: Record<string, DepositsSummaryByNFT> = {};
        filtered.forEach(a => {
          const key = (a.nodeNft || nodeNftAddr || '').toLowerCase();
          if (!byNFTMap[key]) {
            byNFTMap[key] = { nodeNft: a.nodeNft || nodeNftAddr || '-', totalDeposited: '0', totalDepositedUSD: 0, depositCount: 0, lastDeposit: a.timestamp || '', tokensUsed: [] } as any;
          }
          const entry = byNFTMap[key];
          const amt = Number(a.amount) || 0;
          entry.depositCount += 1;
          entry.totalDeposited = String((Number(entry.totalDeposited)||0) + amt);
          entry.totalDepositedUSD = (entry.totalDepositedUSD || 0) + (a.amountUSD || 0);
          entry.lastDeposit = a.timestamp || entry.lastDeposit;
          if (a.tokenSymbol && !entry.tokensUsed.includes(a.tokenSymbol)) entry.tokensUsed.push(a.tokenSymbol);
        });
        setSummaryList(Object.values(byNFTMap));
      } else {
        setSummaryList(dashboardJson.data.summary.byNFT);
      }

            // Update aggregate data (deposited / progress) without disturbing other fields if we have any deposit
      if (mapped.length) {
        const latest = mapped[0]; // newest after sort
        const depositedUSD = latest.currentTotalDepositedUSD || 0;
        const progressVal = latest.depositCapacityPercentage ?? data.progress;
        
        // Calculate total deposited amount in original tokens for display
        const totalDepositedInTokens = filtered.reduce((sum, a) => sum + Number(a.amount || 0), 0);
        const depositedDisplay = `${totalDepositedInTokens.toLocaleString(undefined,{maximumFractionDigits:2})} ${latest.tokenSymbol}`;
        // ALWAYS use static max deposit value, never API value
        const maxDisplay = data.maxDeposit; // Keep exact static value from SuperNodesList.tsx
        
        console.log('[Debug] Update with deposits data (STATIC MAX ONLY):', {
          maxNumeric,
          originalMaxDeposit: data.maxDeposit,
          maxDisplay,
          depositedDisplay,
          progressVal,
          ignoreAPIMax: 'Always using static frontend max deposit'
        });
        
        setData((prev: any) => prev ? { ...prev, deposited: depositedDisplay, maxDeposit: maxDisplay, progress: Number(progressVal.toFixed(2)), nodeNft: nodeNftAddr } : prev);
        // Persist update back to cached list so SuperNodeCard reflects new totals
        try {
          const raw = localStorage.getItem('superNodesMapped');
          if (raw) {
            const list = JSON.parse(raw);
            const updated = list.map((n: any) => n.manageTokenId === data.manageTokenId ? { ...n, deposited: depositedDisplay, maxDeposit: maxDisplay, progress: Number(progressVal.toFixed(2)), nodeNft: nodeNftAddr } : n);
            localStorage.setItem('superNodesMapped', JSON.stringify(updated));
          }
        } catch(e) { console.warn('Failed to persist updated node deposit aggregate', e); }
      } else if (targetNft) {
        // Even if no deposits yet, we ALWAYS use static frontend max deposit values
        const currentDeposited = Number(targetNft.currentDeposited || 0);
        const depositedDisplay = `${currentDeposited.toLocaleString(undefined,{maximumFractionDigits:2})} USDT`;
        
        // ALWAYS use the original static max deposit value from SuperNodesList.tsx
        // NEVER use API maxDepositLimit as it may be incorrect
        const staticMaxDeposit = (() => {
          const match = (data.maxDeposit || '').replace(/,/g,'').match(/\d+(?:\.\d+)?/);
          return match ? Number(match[0]) : 0;
        })();
        
        // Calculate progress based on static max deposit value only
        const progressVal = staticMaxDeposit > 0 ? 
          Math.min(100, (currentDeposited / staticMaxDeposit) * 100) : 0;
        
        // Always use the frontend defined max deposit
        const maxDisplay = data.maxDeposit; // Use exactly what came from SuperNodesList.tsx
        
        console.log('[Debug] Using STATIC values only:', {
          product: data.product,
          originalStaticMaxDeposit: data.maxDeposit,
          staticMaxDeposit,
          maxDisplay,
          ignoreAPIMaxDeposit: 'Always ignoring API maxDepositLimit'
        });
        
        setData((prev: any) => prev ? { 
          ...prev, 
          deposited: depositedDisplay, 
          maxDeposit: maxDisplay,  // Keep original static value
          progress: Number(progressVal.toFixed(2)), 
          nodeNft: targetNft.nftContract 
        } : prev);
        
        console.log('[Debug] Updated data with NFT collection info:', {
          deposited: depositedDisplay,
          maxDeposit: maxDisplay,
          progress: progressVal,
          nodeNft: targetNft.nftContract
        });
      }

    } catch (e) {
      console.warn(e);
    } finally { setLoading(false); }
  }, [data?.nodeNft, data?.manageTokenId, data?.progress, data?.maxDeposit]);

  // Initial deposits load when data available
  useEffect(() => { fetchDeposits(); }, [fetchDeposits]);

  if (loading && !data) {
    return (
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 shadow-2xl flex flex-col items-center space-y-4">
          <div className="w-12 h-12 animate-spin rounded-full border-2 border-gray-200 border-t-[#315591]"></div>
          <p className="text-[#315591] font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className='p-8 text-center text-[#315591]'>Node data not found.</div>;
  }

  // Debug the final data being passed to ManageNode
  console.log('[Debug] Final data passed to ManageNode:', {
    product: data.product,
    maxDeposit: data.maxDeposit,
    depositsCount: deposits.length
  });

  return <ManageNode {...(data as any)} deposits={deposits} onDepositSuccess={fetchDeposits} summaryByNFT={data?.summaryByNFT} summaryList={summaryList} nodeNft={data?.nodeNft} manageTokenId={String(data?.manageTokenId || '')} />;
};

export default NodeManagePage;
