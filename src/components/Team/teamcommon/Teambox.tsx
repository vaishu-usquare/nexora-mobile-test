import React, { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import Image from "next/image";
import { BinaryTreeUser } from "@/hooks/useBinaryTree";

interface ReferralStats {
  totalNetwork: number;
  directReferrals: {
    count: number;
    users: unknown[];
  };
  downline: {
    users: unknown[];
    totalLevels: number;
  };
}

interface TeamboxProps {
  stats: ReferralStats | null; // kept for potential future use but no longer shown
  currentNode?: BinaryTreeUser | null; // focused node from tree navigation
  breadcrumbNodes?: any[]; // (unused now) path from root to current
}

const Teambox = ({ stats, currentNode }: TeamboxProps) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [isClient, setIsClient] = useState(false);
  const [isStats, setIsStats] = useState(true);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Function to generate user initials from name
  const getUserInitials = () => {
    // During SSR or when user is not available, return consistent fallback
    if (!isClient || !user) return "U";

    // Try to get initials from firstName and lastName first
    if (user.firstName && user.lastName) {
      const firstInitial = user.firstName.charAt(0).toUpperCase();
      const lastInitial = user.lastName.charAt(0).toUpperCase();
      return `${firstInitial}${lastInitial}`;
    }

    // Fallback to username
    if (user.username) {
      const username = user.username.trim();
      if (username.length >= 2) {
        return username.substring(0, 2).toUpperCase();
      }
      return username.charAt(0).toUpperCase();
    }

    // Fallback to name if available
    if (user.name) {
      const name = user.name.trim();
      if (name.length >= 2) {
        return name.substring(0, 2).toUpperCase();
      }
      return name.charAt(0).toUpperCase();
    }

    // Final fallback
    return "U";
  };

  const baseLeftStats = currentNode?.leftLegStats || {
    totalDirects: currentNode?.leftLegTotalDirects ?? 0,
    totalDownline: currentNode?.leftLegTotalDownline ?? 0,
  };
  const baseRightStats = currentNode?.rightLegStats || {
    totalDirects: currentNode?.rightLegTotalDirects ?? 0,
    totalDownline: currentNode?.rightLegTotalDownline ?? 0,
  };

  // Count directs on each side by checking nodes whose referrerId equals the current node id
  const { leftDirectsCount, rightDirectsCount } = useMemo(() => {
    const result = { leftDirectsCount: 0, rightDirectsCount: 0 };
    if (!currentNode) return result;
    const rootId = String((currentNode as any).uniqueUserId || currentNode.id);

    const countDirectsInSubtree = (node: BinaryTreeUser | null): number => {
      if (!node) return 0;
      let count = 0;
      const stack: Array<BinaryTreeUser | null> = [node];
      while (stack.length) {
        const curr = stack.pop();
        if (!curr) continue;
        if (curr.referrerId && String(curr.referrerId) === rootId) {
          count += 1;
        }
        if (curr.leftChildUser) stack.push(curr.leftChildUser);
        if (curr.rightChildUser) stack.push(curr.rightChildUser);
      }
      return count;
    };

    result.leftDirectsCount = countDirectsInSubtree(currentNode.leftChildUser);
    result.rightDirectsCount = countDirectsInSubtree(currentNode.rightChildUser);
    return result;
  }, [currentNode]);

  const leftStats = {
    ...baseLeftStats,
    totalDirects: leftDirectsCount,
  };
  const rightStats = {
    ...baseRightStats,
    totalDirects: rightDirectsCount,
  };
  return (
    <>
      <div
        className="hidden md:flex justify-between mt-2 p-4 rounded-2xl backdrop-blur-sm bg-gradient-to-b from-[#b8d6e5] to-[#e6f2f8] mobile_container max-w-[615px] mx-auto"
        style={{
          border: "1px solid #FFFFFF66",
          backdropFilter: "blur(22.799999237060547px)",
        }}
      >
        {/* Left Team */}
        <div className="  rounded-xl w-[45%] p-6 py-2 text-center">
          <h2 className="text-2xl font-bold text-[#315591] text-[18px]">Left Team</h2>
          <p className="text-sm text-[#8ABAD8] mt-2 text-[12px]">Commissionable Volume</p>
          <p className="text-3xl font-bold text-[#315591] text-[22px]">
            {/* {currentNode?.leftLegTotalVolume || 0}  */}
            
            0 CV
          </p>
          <p className="text-green-600 font-semibold text-[12px]">+0 Today</p>
          <div className="mt-4 flex justify-around text-sm text-gray-700">
            <div>
              <p className="font-semibold text-[#8ABAD8] text-[12px]">Total Downline</p>
              <p className="text-[#315591] font-semibold text-[12px]">
                {leftStats.totalDownline}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#8ABAD8] text-[12px]">Total Directs</p>
              <p className="text-[#315591] font-semibold text-[12px]">
                {leftStats.totalDirects}
              </p>
            </div>
          </div>
        </div>

        {/* Center Image and ID */}
        <div className="flex flex-col items-center justify-center text-center">
          <div className="w-[80px] h-[80px] rounded-full overflow-hidden border-1 bg-white  border-white p-2">
            <Image
              src="/images/user.png"
              alt="Profile"
              width={96}
              height={96}
              className="object-cover w-full h-full"
            />
          </div>
          <p className="mt-3 text-[#8ABAD8] text-[12px]">
            ID:{" "}
            {(() => {
              if (currentNode)
                return (
                  (currentNode as any).uniqueUserId || currentNode.id || "N/A"
                );
              return isClient && user?.uniqueUserId
                ? (user as any).uniqueUserId
                : "Loading...";
            })()}
          </p>
          <p className="text-[18px] font-bold text-[#183865]">
            {(() => {
              if (currentNode) {
                if ((currentNode as any).isPlaceholder) return "Loading...";
                return currentNode.username || "User";
              }
              return isClient && user?.username ? user.username : "User";
            })()}
          </p>
        </div>

        {/* Right Team */}
        <div className="  w-[45%] p-6 py-2 text-center">
          <h2 className="text-2xl font-bold text-[#315591] text-[18px]">Right Team</h2>
          <p className="text-sm text-[#8ABAD8] mt-2 text-[12px]">Commissionable Volume</p>
          <p className="text-3xl font-bold text-[#315591] text-[22px]">
            {/* {currentNode?.rightLegTotalVolume || 0}  */}
            
            0 CV
          </p>
          <p className="text-green-600 font-semibold text-[12px]">+0 Today</p>
          <div className="mt-4 flex justify-around text-sm text-[#8ABAD8]">
            <div>
              <p className="font-semibold text-[12px]">Total Downline</p>
              <p className="text-[#315591] font-semibold text-[12px]">
                {rightStats.totalDownline}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[12px]">Total Directs</p>
              <p className="text-[#315591] font-semibold text-[12px]">
                {rightStats.totalDirects}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div
        className="flex flex-col justify-between mt-2 p-4 rounded-2xl backdrop-blur-sm bg-gradient-to-b from-[#b8d6e5] to-[#e6f2f8] md:hidden"
        style={{
          border: "1px solid #FFFFFF66",
          backdropFilter: "blur(22.799999237060547px)",
        }}
      >
        {/* Center Image and ID */}
        <div
          onClick={() => setIsStats(!isStats)}
          className="flex flex-col items-center justify-center text-center"
        >
          <div className="w-12 h-12 sm:w-24 sm:h-24 rounded-full overflow-hidden border-1 bg-white  border-white p-2">
            <Image
              src="/images/user.png"
              alt="Profile"
              width={96}
              height={96}
              className="object-cover w-full h-full"
            />
          </div>
          <p className="mt-3 text-[#8ABAD8] text-sm">
            ID:{" "}
            {(() => {
              if (currentNode)
                return (
                  (currentNode as any).uniqueUserId || currentNode.id || "N/A"
                );
              return isClient && user?.uniqueUserId
                ? (user as any).uniqueUserId
                : "Loading...";
            })()}
          </p>
          <p className="text-xl font-bold text-[#183865]">
            {(() => {
              if (currentNode) {
                if ((currentNode as any).isPlaceholder) return "Loading...";
                return currentNode.username || "User";
              }
              return isClient && user?.username ? user.username : "User";
            })()}
          </p>
        </div>

        {isStats && (
          <div className="flex flex-row items-center justify-between text-center">
            {/* Left Team */}
            <div className="  rounded-xl w-[50%] p-2 text-center">
              <h2 className="text-sm font-bold text-[#315591]">Left Team</h2>
              <p className="text-xs text-[#8ABAD8] mt-2">
                Commissionable Volume
              </p>
              <p className="text-md font-bold text-[#315591]">
                {/* {currentNode?.leftLegTotalVolume || 0}  */}
                0 CV
              </p>
              <p className="text-green-600 font-semibold">+0 Today</p>
              <div className="mt-4 flex justify-around text-sm text-gray-700">
                <div>
                  <p className="font-semibold text-xs sm:text-sm text-[#8ABAD8]">Total Downline</p>
                  <p className="text-[#315591] font-semibold text-xs sm:text-sm">
                    {leftStats.totalDownline}
                  </p>
                </div>
                <div>
                    <p className="font-semibold text-xs sm:text-sm text-[#8ABAD8]">Total Directs</p>
                  <p className="text-[#315591] font-semibold text-xs sm:text-sm">
                    {leftStats.totalDirects}
                  </p>
                </div>
              </div>
            </div>
            {/* Right Team */}

            <div className="  w-[50%] p-2 text-center">
              <h2 className="text-sm font-bold text-[#315591]">Right Team</h2>
              <p className="text-xs text-[#8ABAD8] mt-2">
                Commissionable Volume
              </p>
              <p className="text-md font-bold text-[#315591]">
                {/* {currentNode?.rightLegTotalVolume || 0} CV */}

                0 CV
              </p>
              <p className="text-green-600 font-semibold">+0 Today</p>
              <div className="mt-4 flex justify-around text-sm text-[#8ABAD8]">
                <div>
                  <p className="font-semibold text-xs sm:text-sm text-[#8ABAD8]">Total Downline</p>
                  <p className="text-[#315591] font-semibold text-xs sm:text-sm">
                    {rightStats.totalDownline}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-xs sm:text-sm text-[#8ABAD8]">Total Directs</p>
                  <p className="text-[#315591] font-semibold text-xs sm:text-sm">
                    {rightStats.totalDirects}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Teambox;
