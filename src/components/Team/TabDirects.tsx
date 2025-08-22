import React, { useCallback, useMemo } from 'react'
import TeamboxHead from './teamcommon/TeamboxHead'
import Teambox from './teamcommon/Teambox'
import { useReferralStats } from '@/hooks/useReferralStats';
import { useBinaryTree, type BinaryTreeUser } from '@/hooks/useBinaryTree';
import { useTreeNavigation } from '@/hooks/useTreeNavigation';
import DirectTeam, { type TeamMember } from './direct/DirectTeam';
import DirectTeambox from './direct/DirectTeambox';

const TabDirects = () => {

    const { stats, error } = useReferralStats();
    const { binaryTree, loading: binaryLoading, error: binaryError } = useBinaryTree();

    // Initialize navigation hook with binary tree data (similar to ExactReferralTree)
    const navigationHook = useTreeNavigation(binaryTree as any);
    const {
      getCurrentViewNode,
      navigationState,
      navigateLeftUp,
      navigateLeftDown,
      navigateRightUp,
      navigateRightDown,
      resetToRoot,
      canNavigateLeftUp,
      canNavigateLeftDown,
      canNavigateRightUp,
      canNavigateRightDown,
      navigateToNode,
    } = navigationHook;

    // Set up navigation controls similar to ExactReferralTree using useMemo to prevent infinite re-renders
    const navigationControls = useMemo(() => {
      if (!binaryTree) return null;
      
      const breadcrumbNodes: any[] = [];
      let walker: any = binaryTree;
      breadcrumbNodes.push(walker);
      const pathMoves: string[] = (navigationState as any)?.path || [];
      for (const mv of pathMoves) {
        if (!walker) break;
        walker = mv === "L" ? walker.leftChildUser : walker.rightChildUser;
        if (walker) breadcrumbNodes.push(walker);
      }
      
      return {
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
        currentNode: getCurrentViewNode(),
        breadcrumbNodes,
        navigateToNode,
      };
    }, [
      binaryTree,
      navigationState,
      navigateLeftUp,
      navigateLeftDown,
      navigateRightUp,
      navigateRightDown,
      resetToRoot,
      canNavigateLeftUp,
      canNavigateLeftDown,
      canNavigateRightUp,
      canNavigateRightDown,
      getCurrentViewNode,
      navigateToNode,
    ]);

    // Utility function to collect direct users from binary tree, filtered by referrerId === root user's unique ID
    const collectDirectUsers = useCallback((node: BinaryTreeUser | null, side: 'left' | 'right' = 'left'): TeamMember[] => {
      if (!node) return [];
      const rootUniqueId = node.id;
      const directUsers: TeamMember[] = [];
      const traverse = (currentNode: BinaryTreeUser | null): void => {
        if (!currentNode) return;
        if (currentNode.isDirectUser && currentNode.referrerId === String(rootUniqueId)) {
          directUsers.push({
            id: currentNode.id,
            name: currentNode.username,
            hasAlert: true
          });
        }
        if (currentNode.leftChildUser) traverse(currentNode.leftChildUser);
        if (currentNode.rightChildUser) traverse(currentNode.rightChildUser);
      };
      if (side === 'left' && node.leftChildUser) {
        traverse(node.leftChildUser);
      } else if (side === 'right' && node.rightChildUser) {
        traverse(node.rightChildUser);
      }
      return directUsers;
    }, []);

    // Utility function to count all descendants (downline) in a subtree
    const countDownline = useCallback((node: BinaryTreeUser | null): number => {
      if (!node) return 0;
      let count = 1; // count this node
      if (node.leftChildUser) count += countDownline(node.leftChildUser);
      if (node.rightChildUser) count += countDownline(node.rightChildUser);
      return count;
    }, []);

    // Get left/right team members and downline/directs counts
    const { leftMembers, rightMembers, currentUserName, canGoBack, leftStats, rightStats } = useMemo(() => {
      const currentNode = navigationControls?.currentNode;
      if (!binaryTree) {
        if (stats?.directReferrals?.users) {
          const allDirectUsers: TeamMember[] = stats.directReferrals.users.map(user => ({
            id: user.uniqueUserId,
            name: user.username,
            hasAlert: true
          }));
          const mid = Math.ceil(allDirectUsers.length / 2);
          return {
            leftMembers: allDirectUsers.slice(0, mid),
            rightMembers: allDirectUsers.slice(mid),
            currentUserName: undefined,
            canGoBack: false,
            leftStats: { totalDirects: allDirectUsers.slice(0, mid).length, totalDownline: allDirectUsers.slice(0, mid).length },
            rightStats: { totalDirects: allDirectUsers.slice(mid).length, totalDownline: allDirectUsers.slice(mid).length },
          };
        }
        return {
          leftMembers: [],
          rightMembers: [],
          currentUserName: undefined,
          canGoBack: false,
          leftStats: { totalDirects: 0, totalDownline: 0 },
          rightStats: { totalDirects: 0, totalDownline: 0 },
        };
      }
      // If at root
      if (!currentNode || currentNode.id === binaryTree.id) {
        const leftDirects = collectDirectUsers(binaryTree, 'left');
        const rightDirects = collectDirectUsers(binaryTree, 'right');
        const leftDownline = binaryTree.leftChildUser ? countDownline(binaryTree.leftChildUser) : 0;
        const rightDownline = binaryTree.rightChildUser ? countDownline(binaryTree.rightChildUser) : 0;
        return {
          leftMembers: leftDirects,
          rightMembers: rightDirects,
          currentUserName: undefined,
          canGoBack: false,
          leftStats: { totalDirects: leftDirects.length, totalDownline: leftDownline },
          rightStats: { totalDirects: rightDirects.length, totalDownline: rightDownline },
        };
      }
      // If viewing a specific user's team
      const leftDirects = collectDirectUsers(currentNode, 'left');
      const rightDirects = collectDirectUsers(currentNode, 'right');
      const leftDownline = currentNode.leftChildUser ? countDownline(currentNode.leftChildUser) : 0;
      const rightDownline = currentNode.rightChildUser ? countDownline(currentNode.rightChildUser) : 0;
      return {
        leftMembers: leftDirects,
        rightMembers: rightDirects,
        currentUserName: currentNode.username,
        canGoBack: true,
        leftStats: { totalDirects: leftDirects.length, totalDownline: leftDownline },
        rightStats: { totalDirects: rightDirects.length, totalDownline: rightDownline },
      };
    }, [binaryTree, stats, collectDirectUsers, countDownline, navigationControls]);
  
    if (binaryLoading) {
      return (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 shadow-2xl flex flex-col items-center space-y-4">
            <div className="w-12 h-12 animate-spin rounded-full border-2 border-gray-200 border-t-[#315591]"></div>
            <p className="text-[#315591] font-medium">Loading...</p>
          </div>
        </div>
      );
    }

    if (error || binaryError) {
      return (
        <div className="m-auto w-full max-w-5xl">
          <div className="text-center py-8">
            <div className="text-lg text-red-500">Error: {error || binaryError}</div>
          </div>
        </div>
      );
    }

  return (
    <>
     <div className="m-auto  w-full max-w-5xl">
        <div className="w-full relative">
            <TeamboxHead 
              country={navigationControls?.currentNode?.country}
              referrerId={navigationControls?.currentNode?.referrerId}
            />
            <DirectTeambox
              stats={stats}
              currentNode={navigationControls?.currentNode}
              breadcrumbNodes={navigationControls?.breadcrumbNodes}
              leftStats={leftStats}
              rightStats={rightStats}
            />
            <DirectTeam
              leftTitle="Left Team"
              rightTitle="Right Team"
              leftMembers={leftMembers}
              rightMembers={rightMembers}
              onUserClick={navigateToNode}
              currentUserName={currentUserName}
              canGoBack={canGoBack}
              onGoBack={resetToRoot}
            />
          </div>
        </div>
    </>
  )
}

export default TabDirects