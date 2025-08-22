import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { RootState } from '../store';

interface UseAuthRedirectProps {
  redirectAuthenticated?: boolean;
  redirectUnauthenticated?: boolean;
  redirectTo?: string;
}

export const useAuthRedirect = ({
  redirectAuthenticated = false,
  redirectUnauthenticated = false,
  redirectTo = '/',
}: UseAuthRedirectProps = {}) => {
  const router = useRouter();
  const { user, isInitialized } = useSelector((state: RootState) => state.auth);
  const hasRedirected = useRef(false);

  useEffect(() => {
    // Wait for auth slice to finish hydration/init
    if (!isInitialized) return;

    // Prevent multiple redirects
    if (hasRedirected.current) return;

    if (user && redirectAuthenticated) {
      hasRedirected.current = true;
      router.push(redirectTo);
    }

    if (!user && redirectUnauthenticated) {
      hasRedirected.current = true;
      router.push(redirectTo);
    }
  }, [user, redirectAuthenticated, redirectUnauthenticated, redirectTo, router, isInitialized]);

  return { isAuthenticated: !!user, isInitialized };
};