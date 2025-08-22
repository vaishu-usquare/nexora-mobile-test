"use client";

import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import ReduxProvider from "@/components/common/ReduxProvider";
import { LoadingProvider } from "@/components/common/LoadingProvider";
import { NotificationProvider } from "@/components/providers/NotificationProvider";
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

function AuthGuard({ children, isAuthPage }: { children: ReactNode; isAuthPage: boolean }) {
  const router = useRouter();
  const { user, isInitialized } = useSelector((s: RootState) => s.auth);

  useEffect(() => {
    if (!isInitialized) return;
    if (!user && !isAuthPage) {
      router.replace('/signin');
    }
  }, [user, isAuthPage, router, isInitialized]);

  return <>{children}</>;
}

export default function ClientLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/signin" || pathname === "/termsconditions" || pathname === "/signup" || pathname === "/foregt-password" || pathname === "/reset-password" || pathname === "/manual-placement/register" || pathname === "/login-with-verification";

  return (
    <ReduxProvider>
      <AuthGuard isAuthPage={isAuthPage}>
        <LoadingProvider>
          <NotificationProvider>
            <div
              style={{
                backgroundImage: isAuthPage
                  ? "url('/images/start-bg.png')"
                  : "url('/images/backgound.png')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                minHeight: "100vh",
              }}
              className="antialiased"
            >
              {children}
            </div>
          </NotificationProvider>
        </LoadingProvider>
      </AuthGuard>
    </ReduxProvider>
  );
}
