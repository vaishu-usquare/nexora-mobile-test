'use client';

import React from 'react';

const WalletSettings: React.FC = () => {
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-[#315591] mb-8">Wallets</h1>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Primary Wallet</label>
              <p className="text-gray-900">0x1234...5678</p>
            </div>
            <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
              Change
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Backup Wallet</label>
              <p className="text-gray-900">0x8765...4321</p>
            </div>
            <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
              Edit
            </button>
          </div>
          
          <div className="pt-4">
            <button  className="px-4 py-2 bg-[#315591] text-white rounded-lg hover:bg-[#1a2d4d] transition-colors">
              Add New Wallet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletSettings;
