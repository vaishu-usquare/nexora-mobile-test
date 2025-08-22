"use client";

import React, { useEffect, useState } from "react";
import SuperNodeCard from "./SuperNodeCard";
import { getAuthToken } from "@/utils/storage";
import Link from "next/link";
import { packagesByTerm } from "./GuardianNodes";
import { API_BASE_URL } from "@/config/api";

// New response item type for /purchases/my
interface PurchaseItem {
  id: string;
  product: string;
  quantity: number;
  totalPaid: string; // wei string
  tokenRange: string; // e.g. "#3"
  transactionHash: string;
  timestamp: string;
  nftContract?: string; // add contract address
  firstTokenId?: number;
  lastTokenId?: number;
}

interface PurchasesApiResponse {
  success: boolean;
  data?: { purchases?: PurchaseItem[] };
  message?: string;
}

// Add explicit manageTokenId to node card data
interface NodeCardData extends Omit<React.ComponentProps<typeof SuperNodeCard>, "onManage"> {
  manageTokenId?: string;
  nodeNft?: string; // contract address for deposits fetch
}

const SuperNodesList: React.FC = () => {
  const [nodes, setNodes] = useState<NodeCardData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Helpers
  const formatUSDTFromWei = (value: string | number): { formatted: string; numeric: number } => {
    const num = typeof value === "string" ? Number(value) : value;
    if (!isFinite(num)) return { formatted: '-', numeric: 0 };
    const usdt = num / 1e18; // assumes 18 decimals
    return {
      formatted: `${usdt.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT`,
      numeric: usdt,
    };
  };

  const parseMaxDeposit = (product: string): { formatted: string; numeric: number } => {
    // Get max deposit from authoritative source (10-year term packages)
    const packageData = packagesByTerm['10'].find(pkg => pkg.name === product);
    const raw = packageData?.max || '0';
    const numeric = Number(raw.replace(/[^0-9.]/g, '')) || 0;
    
    // Debug logging for troubleshooting
    console.log(`[SuperNodesList] parseMaxDeposit for ${product}:`, {
      packageData,
      rawMaxDeposit: raw,
      numericMaxDeposit: numeric
    });
    
    return { formatted: raw, numeric };
  };

  const formatDate = (iso: string): string => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  };

  const shortStr = (str?: string, front = 4, back = 4): string => {
    if (!str) return "-";
    if (str.length <= front + back + 1) return str;
    return `${str.slice(0, front)}...${str.slice(-back)}`;
  };

  useEffect(() => {
    const fetchSuperNodes = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = getAuthToken();
        if (!token) {
          setError("Not authenticated. Please sign in.");
          setLoading(false);
          return;
        }

        const res = await fetch(`${API_BASE_URL}/purchases/my`, {
          method: "GET",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new Error(text || `Request failed with ${res.status}`);
        }

        const json: PurchasesApiResponse = await res.json();
        const purchases = json?.data?.purchases || [];

        const mapped: NodeCardData[] = purchases.map((p) => {
          const { formatted: priceFormatted, numeric: priceNumeric } = formatUSDTFromWei(p.totalPaid);
          const { formatted: maxFormatted, numeric: maxNumeric } = parseMaxDeposit(p.product?.trim());
          const progress = maxNumeric ? Math.min(100, (priceNumeric / maxNumeric) * 100) : 0;
          
          const nodeData = {
            product: p.product?.trim() || "-",
            price: priceFormatted,
            dateOfPurchase: formatDate(p.timestamp),
            orderId: shortStr(p.id) || shortStr(p.transactionHash),
            nftId: p.tokenRange || "-",
            status: "Completed",
            amountMinted: "-",
            deposited: priceFormatted,
            maxDeposit: maxFormatted,
            progress: Number(progress.toFixed(2)),
            manageDisabled: false,
            manageTokenId: p.lastTokenId ? String(p.lastTokenId) : p.tokenRange?.replace('#','') || p.id,
            nodeNft: p.nftContract,
          };
          
          // Debug log each node card data
          console.log(`[SuperNodesList] Node card data for ${nodeData.product}:`, {
            product: nodeData.product,
            maxDeposit: nodeData.maxDeposit,
            maxNumeric,
            progress: nodeData.progress
          });
          
          return nodeData;
        });

        setNodes(mapped);
        // Persist for Manage page look-up
        try { localStorage.setItem('superNodesMapped', JSON.stringify(mapped)); } catch {}
      } catch (err: unknown) {
        console.error("Failed to fetch purchases", err);
        setError("Failed to load super nodes");
      } finally {
        setLoading(false);
      }
    };

    fetchSuperNodes();
  }, []);

  return (
    <div className="container mx-auto pb-20 mt-10 px-[20px] sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-[#315591]">My Super Nodes</h2>
        <Link href={'/shield'} className="bg-white border border-[#315591]/30 text-[#315591] px-6 py-2 rounded-lg font-semibold shadow-sm hover:bg-[#e6eefc] transition">Add More Nodes</Link>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 shadow-2xl flex flex-col items-center space-y-4">
            <div className="w-12 h-12 animate-spin rounded-full border-2 border-gray-200 border-t-[#315591]"></div>
            <p className="text-[#315591] font-medium">Loading...</p>
          </div>
        </div>
      )}
      {error && !loading && (
        <div className="text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-2 mb-4">{error}</div>
      )}

      {!loading && !error && (
        nodes.length > 0 ? (
          <div className="flex flex-col gap-6">
            {nodes.map((node, idx) => (<SuperNodeCard key={idx} {...node} />))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center bg-white border border-[#315591]/20 rounded-xl p-10">
            <p className="text-[#315591] text-xl font-semibold">No Super Nodes yet</p>
            <p className="text-gray-600 mt-2">You haven’t purchased any Super Nodes. Get started by adding one.</p>
            <Link href="/shield" className="mt-4 inline-block bg-[#315591] text-white px-5 py-2.5 rounded-lg font-medium hover:bg-[#274774] transition">Add your first node</Link>
          </div>
        )
      )}
    </div>
  );
};

export default SuperNodesList;