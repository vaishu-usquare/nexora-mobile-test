'use client';

import React from 'react';

const NotificationSettings: React.FC = () => {
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-[#315591] mb-8">Notifications</h1>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Notifications</label>
              <p className="text-gray-900">Enabled</p>
            </div>
            <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
              Configure
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Push Notifications</label>
              <p className="text-gray-900">Disabled</p>
            </div>
            <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
              Enable
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SMS Notifications</label>
              <p className="text-gray-900">Enabled</p>
            </div>
            <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
              Configure
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
