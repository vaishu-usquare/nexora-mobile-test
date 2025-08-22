import { useState, useEffect } from 'react';

interface NodeData {
  price: string;
  dateOfPurchase: string;
  orderId: string;
  nftId: string;
  status: string;
  amountMinted: string;
  deposited: string;
  maxDeposit: string;
  progress: number;
  product?: string;
}

// Mock data - in a real app, this would be an API call
const mockNodesData: Record<string, NodeData> = {
  'ORD001': {
    price: '$1,000',
    dateOfPurchase: '2024-01-15',
    orderId: 'ORD001',
    nftId: 'NFT123',
    status: 'Active',
    amountMinted: '100 AK111',
    deposited: '$500',
    maxDeposit: '$1,000',
    progress: 50,
    product: 'Ignite',
  },
  'ORD002': {
    price: '$2,500',
    dateOfPurchase: '2024-02-20',
    orderId: 'ORD002',
    nftId: 'NFT456',
    status: 'Active',
    amountMinted: '250 AK111',
    deposited: '$1,250',
    maxDeposit: '$2,500',
    progress: 50,
    product: 'Elite',
  },
  'ORD003': {
    price: '$5,000',
    dateOfPurchase: '2024-03-10',
    orderId: 'ORD003',
    nftId: 'NFT789',
    status: 'Active',
    amountMinted: '500 AK111',
    deposited: '$2,500',
    maxDeposit: '$5,000',
    progress: 50,
    product: 'Genesis',
  },
};

export const useNodeData = (orderId: string) => {
  const [nodeData, setNodeData] = useState<NodeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNodeData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const data = mockNodesData[orderId];
        if (data) {
          setNodeData(data);
        } else {
          setError('Node not found');
        }
      } catch (err) {
        setError('Failed to fetch node data');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchNodeData();
    }
  }, [orderId]);

  return { nodeData, loading, error };
};
