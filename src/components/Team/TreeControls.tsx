'use client';
import React, { useCallback, useState } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { logout } from '@/features/auth/authSlice';
import { useRouter } from 'next/navigation';

interface TreeControlsProps {
  navigationControls?: {
    navigateLeftUp: () => void;
    navigateLeftDown: () => void;
    navigateRightUp: () => void;
    navigateRightDown: () => void;
    resetToRoot: () => void;
    canNavigateLeftUp: boolean;
    canNavigateLeftDown: boolean;
    canNavigateRightUp: boolean;
    canNavigateRightDown: boolean;
    navigationState: {
      leftDepth: number;
      rightDepth: number;
    };
    currentNode?: any; // newly added for passing focused node info
    breadcrumbNodes?: any[]; // path nodes from root to current
  };
}

const TreeControls: React.FC<TreeControlsProps> = ({ navigationControls }) => {
  const {
    navigateLeftUp,
    navigateLeftDown,
    navigateRightUp,
    navigateRightDown,
    resetToRoot,
    canNavigateLeftUp,
    canNavigateLeftDown,
    canNavigateRightUp,
    canNavigateRightDown,
    navigationState,
    currentNode,
    breadcrumbNodes,
  } = navigationControls || {};

  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const [adding, setAdding] = useState(false);
  const [showMobileControls, setShowMobileControls] = useState(false);

  const handleAddNewMember = useCallback(async () => {
    if (adding) return;
    try {
      setAdding(true);
      // derive referral id similar to InviteLinksDropdown
      const userId = user?.uniqueUserId || user?.id || user?._id || user?.user_id;
      // If no user (already logged out), just go to signup
      const referralLink = userId ? `/signup?ref=${userId}` : '/signup';
      if (userId) {
        // ensure logout so a fresh registration can happen
        await dispatch(logout());
      }
      // small delay to ensure storage cleared
      setTimeout(() => {
        router.push(referralLink);
      }, 50);
    } catch (e) {
      console.error('Add New Member navigation failed', e);
      setAdding(false);
    }
  }, [adding, dispatch, router, user]);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t shadow-lg">
      {/* Mobile Toggle Button - Only visible on small screens */}
      <div className="md:hidden flex justify-center py-2 border-b">
        <button
          onClick={() => setShowMobileControls(!showMobileControls)}
          className="bg-[#8ABAD8] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#6A9BC8] transition-all duration-200"
        >
          {showMobileControls ? 'Hide Controls' : 'Show Controls'}
        </button>
      </div>

      {/* Main Controls Container */}
      <div className={`${showMobileControls ? 'block' : 'hidden'} md:block`}>
        {/* Desktop Layout - Horizontal */}
        <div className="hidden md:flex items-center justify-center gap-3 p-4 overflow-x-auto">
          {/* Left Side Controls */}
          <button 
            className={`w-10 h-10 md:w-8 md:h-8 rounded-full border text-lg flex items-center justify-center transition-all duration-200 ${
              canNavigateLeftDown 
                ? 'border-[#8ABAD8] text-[#8ABAD8] hover:bg-[#8ABAD8] hover:text-white cursor-pointer' 
                : 'border-[#8ABAD880] text-[#8ABAD880] cursor-not-allowed opacity-50'
            }`}
            onClick={canNavigateLeftDown ? navigateLeftDown : undefined}
            disabled={!canNavigateLeftDown}
            title="Navigate Left Side Down (Back to Root)"
          >
               ▲
          </button>
          <button 
            className={`w-10 h-10 md:w-8 md:h-8 rounded-full border text-lg flex items-center justify-center transition-all duration-200 ${
              canNavigateLeftUp 
                ? 'border-[#8ABAD8] text-[#8ABAD8] hover:bg-[#8ABAD8] hover:text-white cursor-pointer' 
                : 'border-[#8ABAD880] text-[#8ABAD880] cursor-not-allowed opacity-50'
            }`}
            onClick={canNavigateLeftUp ? navigateLeftUp : undefined}
            disabled={!canNavigateLeftUp}
            title="Navigate Left Side Up (Deeper)"
          >
         ▼   
          </button>
          
          {/* Center Controls */}
          <button 
            className="border border-[#8ABAD8] text-[#8ABAD8] rounded-full px-4 py-2 md:px-4 md:py-1 text-sm cursor-pointer hover:bg-[#8ABAD8] hover:text-white transition-all duration-200"
            onClick={resetToRoot}
            title="Back to Root View"
          >
            Back On Top
          </button>
          <button className={`border border-[#8ABAD8] rounded-full px-4 py-2 md:px-4 md:py-1 text-sm transition-all duration-200 ${
            canNavigateLeftDown ? 'text-[#8ABAD8] cursor-pointer hover:bg-[#8ABAD820]' : 'text-[#8ABAD880] cursor-not-allowed opacity-50'
          }`} onClick={canNavigateLeftDown ? navigateLeftDown : undefined} disabled={!canNavigateLeftDown} title="Go one level up from left path">
            Go Bottom Left
          </button>
          <button
            onClick={handleAddNewMember}
            disabled={adding}
            className={`bg-[#8ABAD8] text-white rounded-full px-4 py-2 md:px-4 md:py-1 text-sm font-medium transition-all duration-200 ${adding ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:bg-[#6A9BC8]'}`}
          >
            {adding ? 'Redirecting...' : 'Add New Member'}
          </button>
          <button className={`border border-[#8ABAD8] rounded-full px-4 py-2 md:px-4 md:py-1 text-sm transition-all duration-200 ${
            canNavigateRightDown ? 'text-[#8ABAD8] cursor-pointer hover:bg-[#8ABAD820]' : 'text-[#8ABAD880] cursor-not-allowed opacity-50'
          }`} onClick={canNavigateRightDown ? navigateRightDown : undefined} disabled={!canNavigateRightDown} title="Go one level up from right path">
            Go Bottom Right
          </button>
          <button className="border border-[#8ABAD8] text-[#8ABAD8] rounded-full px-4 py-2 md:px-4 md:py-1 text-sm cursor-pointer">
            Level: <span className="text-[#315591] font-medium">
              {navigationState ? Math.max(navigationState.leftDepth, navigationState.rightDepth) + 1 : 1}
            </span>
          </button>
          
          {/* Right Side Controls */}
          <button 
            className={`w-10 h-10 md:w-8 md:h-8 rounded-full border text-lg flex items-center justify-center transition-all duration-200 ${
              canNavigateRightDown 
                ? 'border-[#8ABAD8] text-[#8ABAD8] hover:bg-[#8ABAD8] hover:text-white cursor-pointer' 
                : 'border-[#8ABAD880] text-[#8ABAD880] cursor-not-allowed opacity-50'
            }`}
            onClick={canNavigateRightDown ? navigateRightDown : undefined}
            disabled={!canNavigateRightDown}
            title="Navigate Right Side Down (Back to Root)"
          >
             ▲ 
          </button>
          <button 
            className={`w-10 h-10 md:w-8 md:h-8 rounded-full border text-lg flex items-center justify-center transition-all duration-200 ${
              canNavigateRightUp 
                ? 'border-[#8ABAD8] text-[#8ABAD8] hover:bg-[#8ABAD8] hover:text-white cursor-pointer' 
                : 'border-[#8ABAD880] text-[#8ABAD880] cursor-not-allowed opacity-50'
            }`}
            onClick={canNavigateRightUp ? navigateRightUp : undefined}
            disabled={!canNavigateRightUp}
            title="Navigate Right Side Up (Deeper)"
          >
            ▼
          </button>
        </div>

        {/* Mobile Layout - Grid */}
        <div className="md:hidden p-4">
          {/* Navigation Controls Row */}
          <div className="grid grid-cols-4 gap-3 mb-3">
            <button 
              className={`w-12 h-12 rounded-full border text-lg flex items-center justify-center transition-all duration-200 ${
                canNavigateLeftDown 
                  ? 'border-[#8ABAD8] text-[#8ABAD8] hover:bg-[#8ABAD8] hover:text-white cursor-pointer' 
                  : 'border-[#8ABAD880] text-[#8ABAD880] cursor-not-allowed opacity-50'
              }`}
              onClick={canNavigateLeftDown ? navigateLeftDown : undefined}
              disabled={!canNavigateLeftDown}
              title="Navigate Left Side Down (Back to Root)"
            >
              ▲
            </button>
            <button 
              className={`w-12 h-12 rounded-full border text-lg flex items-center justify-center transition-all duration-200 ${
                canNavigateLeftUp 
                  ? 'border-[#8ABAD8] text-[#8ABAD8] hover:bg-[#8ABAD8] hover:text-white cursor-pointer' 
                  : 'border-[#8ABAD880] text-[#8ABAD880] cursor-not-allowed opacity-50'
              }`}
              onClick={canNavigateLeftUp ? navigateLeftUp : undefined}
              disabled={!canNavigateLeftUp}
              title="Navigate Left Side Up (Deeper)"
            >
              ▼
            </button>
            <button 
              className={`w-12 h-12 rounded-full border text-lg flex items-center justify-center transition-all duration-200 ${
                canNavigateRightDown 
                  ? 'border-[#8ABAD8] text-[#8ABAD8] hover:bg-[#8ABAD8] hover:text-white cursor-pointer' 
                  : 'border-[#8ABAD880] text-[#8ABAD880] cursor-not-allowed opacity-50'
              }`}
              onClick={canNavigateRightDown ? navigateRightDown : undefined}
              disabled={!canNavigateRightDown}
              title="Navigate Right Side Down (Back to Root)"
            >
              ▲
            </button>
            <button 
              className={`w-12 h-12 rounded-full border text-lg flex items-center justify-center transition-all duration-200 ${
                canNavigateRightUp 
                  ? 'border-[#8ABAD8] text-[#8ABAD8] hover:bg-[#8ABAD8] hover:text-white cursor-pointer' 
                  : 'border-[#8ABAD880] text-[#8ABAD880] cursor-not-allowed opacity-50'
              }`}
              onClick={canNavigateRightUp ? navigateRightUp : undefined}
              disabled={!canNavigateRightUp}
              title="Navigate Right Side Up (Deeper)"
            >
              ▼
            </button>
          </div>

          {/* Action Buttons Row */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <button 
              className="border border-[#8ABAD8] text-[#8ABAD8] rounded-lg px-3 py-3 text-sm cursor-pointer hover:bg-[#8ABAD8] hover:text-white transition-all duration-200"
              onClick={resetToRoot}
              title="Back to Root View"
            >
              Back On Top
            </button>
            <button className={`border border-[#8ABAD8] rounded-lg px-3 py-3 text-sm transition-all duration-200 ${
              canNavigateLeftDown ? 'text-[#8ABAD8] cursor-pointer hover:bg-[#8ABAD820]' : 'text-[#8ABAD880] cursor-not-allowed opacity-50'
            }`} onClick={canNavigateLeftDown ? navigateLeftDown : undefined} disabled={!canNavigateLeftDown} title="Go one level up from left path">
              Go Bottom Left
            </button>
          </div>

          {/* Add Member and Level Row */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <button
              onClick={handleAddNewMember}
              disabled={adding}
              className={`bg-[#8ABAD8] text-white rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 ${adding ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:bg-[#6A9BC8]'}`}
            >
              {adding ? 'Redirecting...' : 'Add New Member'}
            </button>
            <button className={`border border-[#8ABAD8] rounded-lg px-3 py-3 text-sm transition-all duration-200 ${
              canNavigateRightDown ? 'text-[#8ABAD8] cursor-pointer hover:bg-[#8ABAD820]' : 'text-[#8ABAD880] cursor-not-allowed opacity-50'
            }`} onClick={canNavigateRightDown ? navigateRightDown : undefined} disabled={!canNavigateRightDown} title="Go one level up from right path">
              Go Bottom Right
            </button>
          </div>

          {/* Level Display Row */}
          <div className="flex justify-center">
            <button className="border border-[#8ABAD8] text-[#8ABAD8] rounded-lg px-6 py-3 text-sm cursor-pointer">
              Level: <span className="text-[#315591] font-medium">
                {navigationState ? Math.max(navigationState.leftDepth, navigationState.rightDepth) + 1 : 1}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TreeControls;
