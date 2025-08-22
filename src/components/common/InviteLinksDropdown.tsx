'use client';

import React, { useState } from 'react';
import { Copy, Share2, X } from 'lucide-react';
import { useToast } from './ToastContainer';

interface User {
    id: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
    gender: string;
    city: string;
    country: string;
    isEmailVerified: boolean;
    token: string;
    uniqueUserId?: string;
    _id?: string;
    name?: string;
    user_id?: string;
}

interface InviteLinksDropdownProps {
    isOpen: boolean;
    onClose: () => void;
    user: User | null;
    getUserInitials: () => string;
}

export default function InviteLinksDropdown({ isOpen, onClose, user, getUserInitials }: InviteLinksDropdownProps) {
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const { showSuccess, showError } = useToast();

    const copyToClipboard = async (text: string, fieldName: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedField(fieldName);
            
            // Show success toast message
            const fieldNames = {
                'id': 'User ID',
                'referral': 'Referral Link',
                'replicated': 'Website Link'
            };
            showSuccess(`${fieldNames[fieldName as keyof typeof fieldNames]} copied to clipboard!`);
            
            setTimeout(() => setCopiedField(null), 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
            showError('Failed to copy to clipboard. Please try again.');
        }
    };

    const userId = user?.uniqueUserId || user?.id || user?._id || user?.user_id || '0000000';
    const referralLink = `https://nexora-backoffice.com/signup?ref=${userId}`;

    if (!isOpen) return null;   

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 min-h-screen" onClick={onClose}>
            <div className="bg-white rounded-2xl w-full max-w-md max-h-[100vh] overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
                {/* Header with user info */}
                <div className="p-6 border-b border-gray-200 relative">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#315591] text-white flex items-center justify-center text-lg font-semibold">
                            {getUserInitials()}
                        </div>
                        <div className="flex-1">
                            <div className="text-lg font-semibold text-gray-900">
                                {user?.username || user?.name || 'Alok Kumar saho'}
                            </div>
                            <div className="text-sm text-gray-500">
                                ID: {userId}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scrollable content */}
                <div className="overflow-y-auto max-h-[60vh]">
                    {/* Invite links section */}
                    <div className="p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Share2 className="w-5 h-5 text-gray-600" />
                            <h3 className="text-lg font-semibold text-gray-900">Invite links</h3>
                        </div>

                        {/* My ID */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">My ID:</label>
                            <p className="text-xs text-gray-500 mb-2">Share your ID directly with others. They can enter it manually during signup.</p>
                            <div className="relative">
                                <div className="bg-gray-100 rounded-lg p-3 pr-12 text-sm text-gray-600 break-all">
                                    {userId}
                                </div>
                                <button
                                    onClick={() => copyToClipboard(userId, 'id')}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors cursor-pointer"
                                >
                                    <Copy className={`w-4 h-4 ${copiedField === 'id' ? 'text-green-500' : 'text-gray-500'}`} />
                                </button>
                            </div>
                        </div>

                        {/* Referral link */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Referral Link:</label>
                            <p className="text-xs text-gray-500 mb-2">Share this link to refer new users. They will be automatically linked to your account.</p>
                            <div className="relative">
                                <div className="bg-gray-100 rounded-lg p-3 pr-12 text-sm text-gray-600 break-all">
                                    {referralLink}
                                </div>
                                <button
                                    onClick={() => copyToClipboard(referralLink, 'referral')}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors cursor-pointer"
                                >
                                    <Copy className={`w-4 h-4 ${copiedField === 'referral' ? 'text-green-500' : 'text-gray-500'}`} />
                                </button>
                            </div>
                        </div>

                        {/* Replicated Website Link */}
                        {/* <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Replicated Website Link:</label>
                            <div className="relative">
                                <div className="bg-gray-100 rounded-lg p-3 pr-12 text-sm text-gray-600 break-all">
                                    {replicatedLink}
                                </div>
                                <button
                                    onClick={() => copyToClipboard(replicatedLink, 'replicated')}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors"
                                >
                                    <Copy className={`w-4 h-4 ${copiedField === 'replicated' ? 'text-green-500' : 'text-gray-500'}`} />
                                </button>
                            </div>
                        </div> */}
                    </div>
                </div>              
            </div>
        </div>
    );
} 