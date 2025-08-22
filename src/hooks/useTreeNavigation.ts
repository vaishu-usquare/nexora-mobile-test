import { useCallback, useMemo, useRef, useState } from "react";

type Move = "L" | "R";

export type BinaryTreeUser = {
  id: number;
  username: string;
  profileImageUrl: string | null;
  level: number;
  treeId: number;
  isRootUser: boolean;
  isDirectUser: boolean;
  registrationStatus: number;
  teamAdditionStatus: number;
  leftLegTotalVolume: number;
  rightLegTotalVolume: number;
  leftChildUser: BinaryTreeUser | null;
  rightChildUser: BinaryTreeUser | null;
  isPlaceholder?: boolean;
  position?: string;
  country?: string; // new field from API
  referrerId?: string; // new field from API
};

export const useTreeNavigation = (root: BinaryTreeUser | null) => {
  const [path, setPath] = useState<Move[]>([]);
  const rootRef = useRef(root);
  if (rootRef.current !== root) rootRef.current = root;

  const resolveNode = useCallback((start: BinaryTreeUser, moves: Move[]) => {
    const clamped: Move[] = [];
    let node = start;
    for (const m of moves) {
      const next = m === "L" ? node.leftChildUser : node.rightChildUser;
      if (!next) break;
      clamped.push(m);
      node = next;
    }
    return { node, clamped };
  }, []);

  const { node: currentNode, clamped } = useMemo(() => {
    if (!rootRef.current) return { node: null as BinaryTreeUser | null, clamped: [] as Move[] };
    return resolveNode(rootRef.current, path);
  }, [path, resolveNode]);

  // keep state in sync if the tree changed and we had to clamp the path
  if (currentNode && clamped.length !== path.length) {
    Promise.resolve().then(() => setPath(clamped));
  }

  const navigateLeftUp = useCallback(() => {
    if (currentNode?.leftChildUser) setPath(p => [...p, "L"]);
  }, [currentNode]);

  const navigateRightUp = useCallback(() => {
    if (currentNode?.rightChildUser) setPath(p => [...p, "R"]);
  }, [currentNode]);

  const navigateLeftDown = useCallback(() => {
    setPath(p => (p[p.length - 1] === "L" ? p.slice(0, -1) : p));
  }, []);

  const navigateRightDown = useCallback(() => {
    setPath(p => (p[p.length - 1] === "R" ? p.slice(0, -1) : p));
  }, []);

  const resetToRoot = useCallback(() => setPath([]), []);

  // find path to a node id via DFS
  const navigateToNode = useCallback((targetId: number) => {
    if (!rootRef.current) return;
    const dfs = (node: BinaryTreeUser | null, acc: Move[]): Move[] | null => {
      if (!node) return null;
      if (node.id === targetId) return acc;
      const left = dfs(node.leftChildUser, [...acc, 'L']);
      if (left) return left;
      const right = dfs(node.rightChildUser, [...acc, 'R']);
      if (right) return right;
      return null;
    };
    const result = dfs(rootRef.current, []);
    if (result) setPath(result);
  }, []);

  const canNavigateLeftUp = !!currentNode?.leftChildUser;
  const canNavigateRightUp = !!currentNode?.rightChildUser;
  const canNavigateLeftDown = path[path.length - 1] === "L";
  const canNavigateRightDown = path[path.length - 1] === "R";

  const leftDepth = path.filter(m => m === "L").length;
  const rightDepth = path.filter(m => m === "R").length;

  return {
    getCurrentViewNode: () => currentNode || rootRef.current || null,
    navigationState: { path, leftDepth, rightDepth },
    navigateLeftUp,
    navigateLeftDown,
    navigateRightUp,
    navigateRightDown,
    resetToRoot,
    navigateToNode,
    canNavigateLeftUp,
    canNavigateLeftDown,
    canNavigateRightUp,
    canNavigateRightDown,
  };
};
