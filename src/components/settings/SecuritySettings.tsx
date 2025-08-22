'use client';
import React, { useState } from 'react';

const SecuritySettings: React.FC<{ isDrawerOpen: boolean, openDrawer: () => void, closeDrawer: () => void }> = ({ isDrawerOpen, openDrawer, closeDrawer }) => {

  return (
    <>
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold text-[#315591] mb-8">Security</h1>
        
        <div className="bg-white/80 rounded-lg shadow-sm border border-white/30 backdrop-blur-[22.8px] p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email verification</label>
                <p className="text-gray-900">Email verification at login</p>
              </div>
              <button 
                onClick={openDrawer}
                style={{ width: '150px' }} 
                className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors"
              >
                Enable
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Two-Factor Authentication</label>
                <p className="text-gray-900">Enabled</p>
              </div>
              <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
                Configure
              </button>
            </div>
            
            {/* <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <p className="text-gray-900">Last changed 30 days ago</p>
              </div>
              <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
                Change
              </button>
            </div> */}
{/*             
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Login Sessions</label>
                <p className="text-gray-900">3 active sessions</p>
              </div>
              <button style={{ width: '150px' }} className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors">
                Manage
              </button>
            </div> */}
          </div>
        </div>
      </div>

      {/* Overlay */}
      {isDrawerOpen && (
        <div 
          className="fixed inset-0 bg-white/40 bg-opacity-50 flex items-center justify-end z-[9999]"
          onClick={closeDrawer}
        />
      )}

     
    </>
  );
};

export default SecuritySettings;