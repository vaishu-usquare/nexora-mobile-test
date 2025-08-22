'use client';

import React from 'react';
import { SettingsTab } from './Settings';

interface SettingsSidebarProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
}

const SettingsSidebar: React.FC<SettingsSidebarProps> = ({ activeTab, onTabChange }) => {
  const menuItems = [
    {
      id: 'account' as SettingsTab,
      title: 'Account',
      description: 'Edit your profile',
      icon: '👤'
    },
    {
      id: 'security' as SettingsTab,
      title: 'Security',
      description: 'Protect your account',
      icon: '🔒'
    },
    // {
    //   id: 'wallets' as SettingsTab,
    //   title: 'Wallets',
    //   description: 'Edit your wallets',
    //   icon: '💼'
    // },
    {
      id: 'back-office' as SettingsTab,
      title: 'Back Office',
      description: 'Manage your subscription',
      icon: '🏢'
    },
    // {
    //   id: 'notifications' as SettingsTab,
    //   title: 'Notifications',
    //   description: 'Edit your notifications',
    //   icon: '📢'
    // },
    {
      id: 'team-settings' as SettingsTab,
      title: 'Team Settings',
      description: 'Change your team settings',
      icon: '👥'
    }
  ];

  return (
    <div className="w-80  shadow-lg min-h-screen p-6 border-r border-gray-200">
      <h1 className="text-2xl font-bold text-[#315591] mb-8">Settings</h1>
      
      <nav className="space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full text-left p-4 rounded-lg transition-all duration-200 ${
              activeTab === item.id
                ? 'bg-[#315591] text-white shadow-lg'
                : 'hover:bg-gray-50 text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-3">
              <span className="text-xl">{item.icon}</span>
              <div>
                <div className={`font-medium ${
                  activeTab === item.id ? 'text-white' : 'text-gray-800'
                }`}>
                  {item.title}
                </div>
                <div className={`text-sm ${
                  activeTab === item.id ? 'text-gray-200' : 'text-gray-500'
                }`}>
                  {item.description}
                </div>
              </div>
            </div>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default SettingsSidebar;
