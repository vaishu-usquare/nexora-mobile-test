

'use client';

import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  
  // Check authentication status
  const { isAuthenticated } = useAuthRedirect({ 
    redirectUnauthenticated: false,
    redirectAuthenticated: false 
  });

  useEffect(() => {
    // Add a small delay to prevent flash
    const timer = setTimeout(() => {
      setIsLoading(false);
      if (!isAuthenticated) {
        router.push('/signin');
      } else {
        router.push('/home');
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Welcome to Nexora</h1>
          <p>Please wait while we redirect you...</p>
        </div>
      </div>
    );
  }

  return null;
}
