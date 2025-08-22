'use client';

import React from 'react';

const TeamSettings: React.FC = () => {
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-[#315591] mb-8">Team Settings</h1>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Team Structure</label>
              <p className="text-gray-900">Binary Tree</p>
            </div>
            <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
              Change
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Referral Code</label>
              <p className="text-gray-900">ABC123</p>
            </div>
            <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
              Regenerate
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Auto Placement</label>
              <p className="text-gray-900">Enabled</p>
            </div>
            <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
              Configure
            </button>
          </div>
          
          <div className="pt-4">
            <button style={{ width: '150px' }} className="px-4 py-2 bg-[#315591] text-white rounded-lg hover:bg-[#1a2d4d] transition-colors">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamSettings;
