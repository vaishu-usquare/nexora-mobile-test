import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useTreeNavigation } from "@/hooks/useTreeNavigation";
import { useBinaryTree, BinaryTreeUser } from "@/hooks/useBinaryTree";
import { useRouter } from "next/navigation";
import axios from "axios";
import { API_BASE_URL } from "@/config/api";

// Hook to detect window size
const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    if (typeof window !== "undefined") {
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  return windowSize;
};

const Tree = dynamic(
  () => import("react-organizational-chart").then((mod) => mod.Tree),
  { ssr: false }
);
const TreeNode = dynamic(
  () => import("react-organizational-chart").then((mod) => mod.TreeNode),
  { ssr: false }
);

interface ReferralUser {
  uniqueUserId: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
  level?: number;
  referredBy?: string;
  leftTeamBV?: number;
  rightTeamBV?: number;
  children?: ReferralUser[];
  isPlaceholder?: boolean;
  position?: string;
}

interface ReferralStats {
  directReferrals: {
    users: ReferralUser[];
    count: number;
  };
  downline: {
    users: ReferralUser[];
    count: number;
    totalLevels: number;
  };
  totalNetwork: number;
}

interface ExactReferralTreeProps {
  stats: ReferralStats | null;
  onNavigationChange?: (navigationControls: any) => void;
}

const UserNode: React.FC<{
  user: BinaryTreeUser | ReferralUser;
  isRoot?: boolean;
  referredBy?: string;
  onClick?: (id: number) => void;
  depth?: number;
}> = ({ user, isRoot = false, referredBy, onClick, depth = 0 }) => {
  const isLegacyUser = "uniqueUserId" in user;
  const userId = isLegacyUser
    ? (user as ReferralUser).uniqueUserId
    : (user as BinaryTreeUser).id.toString();
  const username = isLegacyUser
    ? (user as ReferralUser).username
    : (user as BinaryTreeUser).username;
  const leftVolume = isLegacyUser
    ? (user as ReferralUser).leftTeamBV || 0
    : (user as BinaryTreeUser).leftLegTotalVolume;
  const rightVolume = isLegacyUser
    ? (user as ReferralUser).rightTeamBV || 0
    : (user as BinaryTreeUser).rightLegTotalVolume;
  const userLevel = isLegacyUser
    ? (user as ReferralUser).level
    : (user as BinaryTreeUser).level;

  return (
    <div
      className="flex flex-col items-center cursor-pointer"
      style={{ margin: "0 20px" }}
      onClick={() =>
        !("isPlaceholder" in (user as any) && (user as any).isPlaceholder) &&
        onClick &&
        onClick(parseInt(userId))
      }
    >
      <div className="relative mb-3">
        <div
          className="w-12 h-12 rounded-full overflow-hidden bg-[#315591] flex items-center justify-center relative z-10"
        >
          <div className="w-12 h-12 rounded-full overflow-hidden bg-white flex items-center justify-center">
            <Image
              src="/images/user.png"
              alt="Profile"
              width={32}
              height={32}
              className="object-cover w-8 h-8"
            />
          </div>
        </div>
      </div>
      <span className="text-sm font-semibold text-[#22223B] min-w-[100px] text-center whitespace-nowrap mb-2">
        {username}
      </span>
      {/* Only show Team labels at root level (depth 0) */}
      {depth === 0 && (
        <div className="flex justify-between w-full mt-1 text-xs font-semibold max-w-[300px] px-4">
          <div className="text-[#315591]">
            Left Team
          </div>
          <div className="text-[#315591]">
            Right Team
          </div>
        </div>
      )}
    </div>
  );
};

const PlaceholderNode: React.FC<{
  position?: string;
  onClick?: () => void;
  disabled?: boolean;
  depth?: number;
}> = ({ position, onClick, disabled, depth = 0 }) => (
  <div
    onClick={!disabled ? onClick : undefined}
    className={`flex flex-col items-center cursor-pointer ${
      disabled
        ? "cursor-not-allowed opacity-50"
        : "cursor-pointer hover:opacity-80 transition"
    }`}
    style={{ margin: "0 20px" }}
  >
    <div className="relative mb-3">
      <div className="w-12 h-12 rounded-full overflow-hidden bg-[#315591] flex items-center justify-center relative z-10">
        <div className="text-white text-2xl font-light">+</div>
      </div>
    </div>
    <span className="text-sm font-medium min-w-[100px] text-gray-600 text-center whitespace-nowrap mb-2">
      Available
    </span>
    {/* Only show Team labels at root level (depth 0) */}
    {depth === 0 && (
      <div className="flex justify-between w-full mt-1 text-xs font-semibold max-w-[300px] px-4">
        <div className="text-[#315591]">
          Left Team
        </div>
        <div className="text-[#315591]">
          Right Team
        </div>
      </div>
    )}
  </div>
);

// Function to convert BinaryTreeUser to internal normalized structure
const convertBinaryTreeToTreeStructure = (
  node: BinaryTreeUser | null,
  maxDepth: number = 3,
  currentDepth: number = 0
): BinaryTreeUser => {
  // If no node exists at this level, create a placeholder
  if (!node) {
    // Create position label based on the depth and side
    const position =
      currentDepth === 0
        ? "Root Position"
        : currentDepth === 1
        ? currentDepth % 2 === 0
          ? "Left Position"
          : "Right Position"
        : currentDepth === 2
        ? "Left Position"
        : "Right Position";

    return createPlaceholderNode(
      `placeholder-${currentDepth}-${Math.random().toString(36).substr(2, 5)}`,
      position
    );
  }

  // If we've reached max depth, stop recursion but return the node
  if (currentDepth >= maxDepth) {
    return node;
  }

  // Always ensure we have exactly 15 nodes (1 + 2 + 4 + 8) by creating placeholders
  // for any missing nodes up to 3 levels deep
  const normalizedLeftChild = node.leftChildUser
    ? convertBinaryTreeToTreeStructure(
        node.leftChildUser,
        maxDepth,
        currentDepth + 1
      )
    : createPlaceholderNode(
        `${node.id}-left-${Math.random().toString(36).substr(2, 5)}`,
        "Left Position"
      );

  const normalizedRightChild = node.rightChildUser
    ? convertBinaryTreeToTreeStructure(
        node.rightChildUser,
        maxDepth,
        currentDepth + 1
      )
    : createPlaceholderNode(
        `${node.id}-right-${Math.random().toString(36).substr(2, 5)}`,
        "Right Position"
      );

  return {
    ...node,
    leftChildUser: normalizedLeftChild,
    rightChildUser: normalizedRightChild,
  };
};

// Helper function to create a placeholder node
const createPlaceholderNode = (
  id: string | number,
  position: string,
  blocked: boolean = false
): BinaryTreeUser => {
  return {
    id: typeof id === "string" ? parseInt(id) : id,
    username: "available",
    profileImageUrl: null,
    level: 0,
    treeId: 0,
    isRootUser: false,
    isDirectUser: false,
    registrationStatus: 0,
    teamAdditionStatus: 0,
    leftLegTotalVolume: 0,
    rightLegTotalVolume: 0,
    leftChildUser: null,
    rightChildUser: null,
    isPlaceholder: true,
    position,
    // mark subtree as blocked (non-clickable) when needed
    _blocked: blocked as any,
  } as unknown as BinaryTreeUser & {
    isPlaceholder: boolean;
    position: string;
    _blocked?: boolean;
  };
};

// Function to normalize tree structure for binary tree (always 2 children per node)
const normalizeTreeForBinary = (
  node: ReferralUser,
  maxDepth: number = 3,
  currentDepth: number = 0
): ReferralUser => {
  // If we've reached max depth, stop recursion but return the node without children
  if (currentDepth >= maxDepth) {
    return { ...node, children: [] };
  }

  const children = node.children || [];
  const normalizedChildren: ReferralUser[] = [];

  // Always ensure we have exactly 2 positions (left and right)
  for (let i = 0; i < 2; i++) {
    if (children[i]) {
      // Existing user - recursively normalize their children
      normalizedChildren.push(
        normalizeTreeForBinary(children[i], maxDepth, currentDepth + 1)
      );
    } else {
      // Missing user - create placeholder
      const placeholderPosition = i === 0 ? "Left Position" : "Right Position";
      const placeholderId = `${node.uniqueUserId}-placeholder-${i}`;

      const placeholderNode: ReferralUser = {
        uniqueUserId: placeholderId,
        username: "available",
        firstName: "Available",
        lastName: "Spot",
        email: "",
        createdAt: new Date().toISOString(),
        isPlaceholder: true,
        position: placeholderPosition,
        leftTeamBV: 0,
        rightTeamBV: 0,
        children: [],
      };

      // Always add placeholder children until we reach max depth to ensure 15 nodes
      if (currentDepth < maxDepth - 1) {
        placeholderNode.children = [
          {
            uniqueUserId: `${placeholderId}-left`,
            username: "available",
            firstName: "Available",
            lastName: "Spot",
            email: "",
            createdAt: new Date().toISOString(),
            isPlaceholder: true,
            position: "Left Position",
            leftTeamBV: 0,
            rightTeamBV: 0,
            children: [],
          },
          {
            uniqueUserId: `${placeholderId}-right`,
            username: "available",
            firstName: "Available",
            lastName: "Spot",
            email: "",
            createdAt: new Date().toISOString(),
            isPlaceholder: true,
            position: "Right Position",
            leftTeamBV: 0,
            rightTeamBV: 0,
            children: [],
          },
        ];
      }

      normalizedChildren.push(placeholderNode);
    }
  }

  return {
    ...node,
    children: normalizedChildren,
  };
};

// Render function for binary tree nodes
const renderBinaryTreeNode = (
  node: BinaryTreeUser | null,
  position?: string,
  depth: number = 0,
  parent?: BinaryTreeUser | null,
  onPlaceholderClick?: (
    parentId: number | string,
    side: "left" | "right"
  ) => void,
  blockedSubtree: boolean = false,
  onUserClick?: (id: number) => void,
  maxDepth: number = 3
): React.ReactNode => {
  if (depth >= maxDepth) return null;
  if (!node) {
    const placeholderNode = createPlaceholderNode(
      `placeholder-${Math.random().toString(36).substr(2, 5)}`,
      position || "Empty Position",
      blockedSubtree
    );
    return renderBinaryTreeNode(
      placeholderNode,
      position,
      depth,
      parent,
      onPlaceholderClick,
      blockedSubtree,
      onUserClick,
      maxDepth
    );
  }
  const isPlaceholder = (node as any).isPlaceholder;
  const nodeKey = position ? `${node.id}-${position}` : node.id;
  const side =
    position === "left" ? "left" : position === "right" ? "right" : undefined;
  const childBlocked = blockedSubtree || !!isPlaceholder; // once blocked or current is placeholder, block deeper subtree
  return (
    <TreeNode
      label={
        isPlaceholder ? (
          <PlaceholderNode
            position={(node as any).position}
            disabled={(node as any)._blocked || blockedSubtree}
            depth={depth}
            onClick={
              side && parent && !(node as any)._blocked && !blockedSubtree
                ? () =>
                    onPlaceholderClick && onPlaceholderClick(parent.id, side)
                : undefined
            }
          />
        ) : (
          <UserNode user={node} onClick={onUserClick} depth={depth} />
        )
      }
      key={nodeKey}
    >
      {depth < maxDepth - 1 &&
        renderBinaryTreeNode(
          node.leftChildUser || null,
          "left",
          depth + 1,
          node,
          onPlaceholderClick,
          childBlocked,
          onUserClick,
          maxDepth
        )}
      {depth < maxDepth - 1 &&
        renderBinaryTreeNode(
          node.rightChildUser || null,
          "right",
          depth + 1,
          node,
          onPlaceholderClick,
          childBlocked,
          onUserClick,
          maxDepth
        )}
    </TreeNode>
  );
};

// Type for the legacy tree node - updated to handle placeholders
const renderTree = (
  node: ReferralUser,
  index?: number,
  depth: number = 0,
  parent?: ReferralUser | null,
  onPlaceholderClick?: (parentId: string, side: "left" | "right") => void,
  blockedSubtree: boolean = false,
  maxDepth: number = 3
): React.ReactNode => {
  if (depth >= maxDepth) return null;
  if (!node) {
    const placeholder: ReferralUser = {
      uniqueUserId: `placeholder-${Math.random().toString(36).substr(2, 5)}`,
      username: "available",
      firstName: "Available",
      lastName: "Spot",
      email: "",
      createdAt: new Date().toISOString(),
      isPlaceholder: true,
      position: "Empty Position",
      leftTeamBV: 0,
      rightTeamBV: 0,
      children: [],
    };
    return renderTree(
      placeholder,
      index,
      depth,
      parent,
      onPlaceholderClick,
      blockedSubtree,
      maxDepth
    );
  }
  const isPlaceholder = (node as any).isPlaceholder;
  const nodeKey =
    index !== undefined ? `${node.uniqueUserId}-${index}` : node.uniqueUserId;
  const children = node.children || [];
  const normalizedChildren: ReferralUser[] = [];
  if (depth < maxDepth - 1) {
    for (let i = 0; i < 2; i++) {
      if (i < children.length && children[i]) {
        normalizedChildren.push(children[i]);
      } else {
        const placeholderPosition =
          i === 0 ? "Left Position" : "Right Position";
        normalizedChildren.push({
          uniqueUserId: `${node.uniqueUserId}-placeholder-${i}-${Math.random()
            .toString(36)
            .substr(2, 5)}`,
          username: "available",
          firstName: "Available",
          lastName: "Spot",
          email: "",
          createdAt: new Date().toISOString(),
          isPlaceholder: true,
          position: placeholderPosition,
          leftTeamBV: 0,
          rightTeamBV: 0,
          children: [],
        });
      }
    }
  }
  const childBlocked = blockedSubtree || !!isPlaceholder;
  return (
    <TreeNode
      label={
        isPlaceholder ? (
          <PlaceholderNode
            position={(node as any).position}
            disabled={blockedSubtree}
            depth={depth}
            onClick={
              parent && (node as any).position && !blockedSubtree
                ? () =>
                    onPlaceholderClick &&
                    onPlaceholderClick(
                      parent.uniqueUserId,
                      (node as any).position.toLowerCase().includes("left")
                        ? "left"
                        : "right"
                    )
                : undefined
            }
          />
        ) : (
          <UserNode user={node} depth={depth} />
        )
      }
      key={nodeKey}
    >
      {normalizedChildren.map((child: ReferralUser, idx: number) =>
        renderTree(
          child,
          idx,
          depth + 1,
          node,
          onPlaceholderClick,
          childBlocked,
          maxDepth
        )
      )}
    </TreeNode>
  );
};

// Using React at the top level - removed separate import for useEffect and useState
const ExactReferralTree: React.FC<ExactReferralTreeProps> = ({
  stats,
  onNavigationChange,
}) => {
  const [isClient, setIsClient] = useState(false);
  const { binaryTree, loading, error } = useBinaryTree();
  const [showNavigationControls, setShowNavigationControls] = useState(false);
  const auth = useSelector((state: RootState) => state.auth);
  const token = auth?.user?.token;
  const router = useRouter();
  const { width: windowWidth } = useWindowSize();
  const [placementModal, setPlacementModal] = useState<{
    open: boolean;
    parentId: string | number | null;
    position: "left" | "right" | null;
    status: "idle" | "loading" | "available" | "unavailable";
    message?: string;
  }>({ open: false, parentId: null, position: null, status: "idle" });

  // Determine max depth based on screen size
  const maxDepth = useMemo(() => {
    // On mobile (width < 768px), limit to 3 levels (root + 2 levels = 7 nodes)
    // On desktop, keep full depth (root + 3 levels = 15 nodes)
    return windowWidth < 768 ? 2 : 3;
  }, [windowWidth]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Function to convert binary tree API data to proper structure
  const prepareTreeData = useCallback((): BinaryTreeUser => {
    if (binaryTree) {
      // Convert API data to our internal structure with placeholders
      // maxDepth means root + maxDepth levels
      return convertBinaryTreeToTreeStructure(binaryTree, maxDepth);
    }

    // If there's no binary tree data but we have legacy stats data
    if (stats && stats.directReferrals.users.length) {
      // This would be for backward compatibility
      const legacyRoot: ReferralUser = {
        uniqueUserId: stats.directReferrals.users[0].uniqueUserId,
        username: stats.directReferrals.users[0].username,
        firstName: stats.directReferrals.users[0].firstName,
        lastName: stats.directReferrals.users[0].lastName,
        email: stats.directReferrals.users[0].email,
        createdAt: stats.directReferrals.users[0].createdAt,
        leftTeamBV: 0,
        rightTeamBV: 0,
        children: [],
      };

      // Normalize the legacy tree structure to ensure proper number of nodes
      const normalizedLegacyRoot = normalizeTreeForBinary(legacyRoot, maxDepth);
      return normalizedLegacyRoot as unknown as BinaryTreeUser;
    }

    // No data available - create a complete empty tree with placeholders
    // This ensures we always show all positions even when there's no data
    const emptyRootPlaceholder = createPlaceholderNode(
      "root-placeholder",
      "Root Position"
    );
    return convertBinaryTreeToTreeStructure(emptyRootPlaceholder, maxDepth);
  }, [binaryTree, stats, maxDepth]);

  // Get tree data - memoized to prevent unnecessary recalculations
  const treeData = useMemo(() => prepareTreeData(), [prepareTreeData]);

  // Initialize navigation hook with the tree data - hooks must be called at the top level
  const navigationHook = useTreeNavigation(treeData as any);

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

  // Remove stale ref approach; always push updated controls
  // Reset view whenever a new binaryTree root loads
  useEffect(() => {
    if (binaryTree) {
      resetToRoot();
    }
  }, [binaryTree, resetToRoot]);

  // Provide up-to-date navigation controls to parent so TreeControls buttons work,
  // but avoid recreating on every render to prevent update loops
  const currentNodeSnapshot = getCurrentViewNode();

  const navigationControlsMemo = useMemo(() => {
    const breadcrumbNodes: any[] = [];
    if (treeData) {
      let walker: any = treeData;
      breadcrumbNodes.push(walker);
      const pathMoves: string[] = (navigationState as any)?.path || [];
      for (const mv of pathMoves) {
        if (!walker) break;
        walker = mv === "L" ? walker.leftChildUser : walker.rightChildUser;
        if (walker) breadcrumbNodes.push(walker);
      }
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
      currentNode: currentNodeSnapshot,
      breadcrumbNodes,
      navigateToNode,
    };
  }, [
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
    currentNodeSnapshot,
    treeData,
    navigateToNode,
  ]);

  const currentNodeId = useMemo(() => {
    const n: any = currentNodeSnapshot as any;
    return n ? (n.id ?? n.uniqueUserId ?? '') : '';
  }, [currentNodeSnapshot]);

  const pathKey = useMemo(() => {
    const p: string[] = ((navigationState as any)?.path || []) as string[];
    return p.join('');
  }, [navigationState]);

  const controlsSignature = useMemo(
    () => [
      pathKey,
      String(currentNodeId),
      String(canNavigateLeftUp),
      String(canNavigateLeftDown),
      String(canNavigateRightUp),
      String(canNavigateRightDown),
    ].join('|'),
    [
      pathKey,
      currentNodeId,
      canNavigateLeftUp,
      canNavigateLeftDown,
      canNavigateRightUp,
      canNavigateRightDown,
    ]
  );

  const lastSignatureRef = React.useRef<string>('');

  useEffect(() => {
    if (!onNavigationChange) return;
    if (lastSignatureRef.current === controlsSignature) return;
    lastSignatureRef.current = controlsSignature;
    onNavigationChange(navigationControlsMemo);
  }, [onNavigationChange, controlsSignature, navigationControlsMemo]);

  // Get current view based on navigation (already normalized with placeholders)
  // Always ensure we have a node to display, even if it's a placeholder
  const currentViewNode =
    getCurrentViewNode() ||
    treeData ||
    createPlaceholderNode("root-placeholder", "Root Position");

  const openPlacementModal = (
    parentId: string | number,
    position: "left" | "right"
  ) => {
    setPlacementModal({ open: true, parentId, position, status: "loading" });
    // Validate position
    if (!token) {
      setPlacementModal((prev) => ({
        ...prev,
        status: "unavailable",
        message: "You must be logged in.",
      }));
      return;
    }
    axios
      .post(
        `${API_BASE_URL}/manual-placement/validate-position`,
        { parentUniqueUserId: String(parentId), position },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then((res) => {
        const success =
          res.data?.success !== false && res.data?.data?.available !== false;
        setPlacementModal((prev) => ({
          ...prev,
          status: success ? "available" : "unavailable",
          message: success
            ? "Position available"
            : res.data?.message || "Position not available",
        }));
      })
      .catch((err) => {
        console.error("Validate position failed", err);
        setPlacementModal((prev) => ({
          ...prev,
          status: "unavailable",
          message: "Validation failed",
        }));
      });
  };

  const closePlacementModal = () =>
    setPlacementModal({
      open: false,
      parentId: null,
      position: null,
      status: "idle",
    });

  const goToManualRegister = () => {
    if (
      (placementModal.parentId && placementModal.position === "left") ||
      placementModal.position === "right"
    ) {
      router.push(
        `/manual-placement/register?parent=${placementModal.parentId}&position=${placementModal.position}`
      );
      closePlacementModal();
    }
  };

  const HIDE_ROOT_VISUAL = true;

  return (
    <div className="flex flex-col items-center h-full relative">
      {/* <h2 className="text-2xl font-bold text-[#315591] mb-6 text-center">
        Binary Referral Tree {!binaryTree && !stats && ''} 
        {navigationState.leftDepth > 0 || navigationState.rightDepth > 0 ? 
          ` (Level ${Math.max(navigationState.leftDepth, navigationState.rightDepth) + 1})` : 
          ''
        }
      </h2> */}

      {/* Mobile depth indicator */}
      {windowWidth < 768 && (
        <div className="text-center mb-4">
          <p className="text-sm text-gray-600">
            Mobile view: Showing {maxDepth} levels (root + {maxDepth - 1}{" "}
            levels)
          </p>
        </div>
      )}

      {loading ? (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 shadow-2xl flex flex-col items-center space-y-4">
            <div className="w-12 h-12 animate-spin rounded-full border-2 border-gray-200 border-t-[#315591]"></div>
            <p className="text-[#315591] font-medium">
              Loading your referal tree...
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-600">
          <p className="font-semibold">Unable to load your binary tree</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      ) : (
        <div className="backdrop-blur-sm rounded-3xl pt-0 p-6 transform scale-[0.50] sm:scale-[0.90] origin-top relative max-h-[400px] overflow-hidden">
          {/* Left side navigation controls */}
          {showNavigationControls && (
            <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-2 flex flex-col items-center gap-3">
              <button
                onClick={navigateLeftUp}
                disabled={!canNavigateLeftUp}
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  canNavigateLeftUp
                    ? "bg-blue-500 hover:bg-[#315591] text-white cursor-pointer"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                } transition-colors`}
                title="Navigate deeper into left team"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 15l7-7 7 7"
                  />
                </svg>
              </button>
              <button
                onClick={navigateLeftDown}
                disabled={!canNavigateLeftDown}
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  canNavigateLeftDown
                    ? "bg-blue-500 hover:bg-[#315591] text-white cursor-pointer"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                } transition-colors`}
                title="Navigate back up in left team"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </div>
          )}

          {/* Right side navigation controls */}
          {showNavigationControls && (
            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-2 flex flex-col items-center gap-3">
              <button
                onClick={navigateRightUp}
                disabled={!canNavigateRightUp}
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  canNavigateRightUp
                    ? "bg-blue-500 hover:bg-[#315591] text-white cursor-pointer"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                } transition-colors`}
                title="Navigate deeper into right team"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 15l7-7 7 7"
                  />
                </svg>
              </button>
              <button
                onClick={navigateRightDown}
                disabled={!canNavigateRightDown}
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  canNavigateRightDown
                    ? "bg-blue-500 hover:bg-[#315591] text-white cursor-pointer"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                } transition-colors`}
                title="Navigate back up in right team"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </div>
          )}

          {/* Reset button if we're navigated away from the root */}
          {/* {(navigationState.leftDepth > 0 || navigationState.rightDepth > 0) && (
            <button
              onClick={resetToRoot}
              className="absolute top-3 right-3 bg-gray-700 hover:bg-gray-800 text-white px-3 py-1 rounded-md text-sm flex items-center gap-1"
              title="Return to the top of the tree"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Reset View
            </button>
          )} */}

          {isClient && (
            <div className="tree-wrapper">
              <Tree
                lineWidth={"2px"}
                lineColor={"#22223B"}
                lineBorderRadius={"12px"}
                label={
                  HIDE_ROOT_VISUAL ? (
                    <div
                      style={{ width: 0, height: 0, overflow: "hidden" }}
                      aria-hidden="true"
                      data-root-hidden
                    >
                      {/* Root node hidden visually. Teambox displays root details. */}
                      {/* <UserNode user={currentViewNode || createPlaceholderNode('root', 'Root Position')} isRoot /> */}
                    </div>
                  ) : (
                    <UserNode
                      user={
                        currentViewNode ||
                        createPlaceholderNode("root", "Root Position")
                      }
                      isRoot
                      onClick={navigateToNode}
                    />
                  )
                }
              >
                {currentViewNode && "leftChildUser" in currentViewNode ? (
                  <>
                    {renderBinaryTreeNode(
                      currentViewNode.leftChildUser || null,
                      "left",
                      0,
                      currentViewNode as BinaryTreeUser,
                      openPlacementModal,
                      false,
                      navigateToNode,
                      maxDepth
                    )}
                    {renderBinaryTreeNode(
                      currentViewNode.rightChildUser || null,
                      "right",
                      0,
                      currentViewNode as BinaryTreeUser,
                      openPlacementModal,
                      false,
                      navigateToNode,
                      maxDepth
                    )}
                  </>
                ) : currentViewNode &&
                  (currentViewNode as ReferralUser).children?.length ? (
                  (currentViewNode as ReferralUser).children?.map(
                    (child, idx) =>
                      renderTree(
                        child,
                        idx,
                        0,
                        currentViewNode as ReferralUser,
                        openPlacementModal as any,
                        false,
                        maxDepth
                      )
                  )
                ) : (
                  [
                    renderTree(
                      {
                        uniqueUserId: `left-placeholder-${Math.random()
                          .toString(36)
                          .substr(2, 5)}`,
                        username: "available",
                        firstName: "Available",
                        lastName: "Spot",
                        email: "",
                        createdAt: new Date().toISOString(),
                        isPlaceholder: true,
                        position: "Left Position",
                        leftTeamBV: 0,
                        rightTeamBV: 0,
                        children: [],
                      },
                      0,
                      0,
                      currentViewNode as ReferralUser,
                      openPlacementModal as any,
                      false,
                      maxDepth
                    ),
                    renderTree(
                      {
                        uniqueUserId: `right-placeholder-${Math.random()
                          .toString(36)
                          .substr(2, 5)}`,
                        username: "available",
                        firstName: "Available",
                        lastName: "Spot",
                        email: "",
                        createdAt: new Date().toISOString(),
                        isPlaceholder: true,
                        position: "Right Position",
                        leftTeamBV: 0,
                        rightTeamBV: 0,
                        children: [],
                      },
                      1,
                      0,
                      currentViewNode as ReferralUser,
                      openPlacementModal as any,
                      false,
                      maxDepth
                    ),
                  ]
                )}
              </Tree>
            </div>
          )}
          {/* Manual Placement Modal */}
          {placementModal.open && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 w-full max-w-md relative">
                <button
                  onClick={closePlacementModal}
                  className="absolute top-2 right-2 text-white/70 hover:text-white"
                >
                  ✕
                </button>
                <h3 className="text-xl font-semibold text-white mb-4">
                  Manual Placement
                </h3>
                <p className="text-sm text-white/80 mb-2">
                  Parent ID:{" "}
                  <span className="font-medium">{placementModal.parentId}</span>
                </p>
                <p className="text-sm text-white/80 mb-4 capitalize">
                  Position Requested:{" "}
                  <span className="font-medium">{placementModal.position}</span>
                </p>
                {placementModal.status === "loading" && (
                  <div className="text-white/70 text-sm">
                    Validating position...
                  </div>
                )}
                {placementModal.status === "available" && (
                  <div className="text-green-400 text-sm mb-4">
                    {placementModal.message || "Position available"}
                  </div>
                )}
                {placementModal.status === "unavailable" && (
                  <div className="text-red-400 text-sm mb-4">
                    {placementModal.message || "Position not available"}
                  </div>
                )}
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={goToManualRegister}
                    disabled={placementModal.status !== "available"}
                    className="flex-1 bg-white text-blue-900 font-bold py-2 px-4 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent">
                      {placementModal.status === "available"
                        ? "Register User Here"
                        : "Not Available"}
                    </span>
                  </button>
                  <button
                    onClick={closePlacementModal}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-full"
                  >
                    Cancel
                  </button>
                </div>
                <p className="text-[10px] text-white/50 mt-4 leading-relaxed">
                  After successful registration the new user will appear
                  automatically in this position. If it does not appear
                  immediately, refresh the tree view.
                </p>
              </div>
            </div>
          )}
          <style jsx>{`
            .tree-wrapper :global(.rst__node) {
              position: relative;
            }
            
            /* Completely disable all connecting lines by default */
            .tree-wrapper :global(.rst__lineChildren::before),
            .tree-wrapper :global(.rst__lineChildren::after),
            .tree-wrapper :global(.rst__lineHalfHorizontalRight::before),
            .tree-wrapper :global(.rst__lineHalfHorizontalLeft::before),
            .tree-wrapper :global(.rst__lineFullVertical::after),
            .tree-wrapper :global(.rst__lineHalfVerticalTop::after),
            .tree-wrapper :global(.rst__lineHalfVerticalBottom::after) {
              display: none !important;
            }
            
            /* Only show the horizontal connecting lines between nodes at the same level */
            .tree-wrapper :global(.rst__lineChildren::after) {
              display: block !important;
              content: "";
              position: absolute;
              top: -10px;
              left: 50%;
              width: calc(100% - 40px);
              height: 2px;
              background-color: #22223b;
              transform: translateX(-50%);
            }
            
            /* Show vertical line only from parent to immediate children level */
            .tree-wrapper :global(.rst__tree > .rst__children > .rst__node::before) {
              content: "";
              position: absolute;
              top: -30px;
              left: 50%;
              width: 2px;
              height: 30px;
              background-color: #22223b;
              transform: translateX(-50%);
            }
            
            .tree-wrapper :global(.rst__children .rst__children > .rst__node::before) {
              content: "";
              position: absolute;
              top: -30px;
              left: 50%;
              width: 2px;
              height: 30px;
              background-color: #22223b;
              transform: translateX(-50%);
            }
            
            /* Ensure nodes are evenly spaced and aligned properly */
            .tree-wrapper :global(.rst__tree) {
              display: flex;
              justify-content: center;
            }
            .tree-wrapper :global(.rst__children) {
              display: flex;
              justify-content: space-evenly;
              width: 100%;
              margin-top: 30px;
            }
            
            /* Mobile-specific styles */
            @media (max-width: 767px) {
              .tree-wrapper :global(.rst__children) {
                margin-top: 20px;
              }
              .tree-wrapper :global(.rst__node) {
                margin: 0 8px;
              }
            }
            
            /* Maximum width to limit to visible nodes */
            .tree-wrapper {
              max-width: 100%;
              overflow: hidden;
              margin: 0 auto;
            }
          `}</style>
        </div>
      )}
    </div>
  );
};

export default ExactReferralTree;
