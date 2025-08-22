'use client';

import Link from 'next/link';
import React from 'react';

const BackOfficeSettings: React.FC = () => {
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-[#315591] mb-8">Back Office</h1>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subscription Plan</label>
              <p className="text-gray-900">Premium</p>
            </div>
            <Link href="/plan" style={{ width: '150px' }} className="px-4 py-2 text-center border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
               Plan
            </Link>
          </div>
          
          {/* <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Billing Cycle</label>
              <p className="text-gray-900">Monthly</p>
            </div>
            <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
              Change
            </button>
          </div> */}
          
          {/* <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
              <p className="text-gray-900">Credit Card ****1234</p>
            </div>
            <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
              Update
            </button>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default BackOfficeSettings;
