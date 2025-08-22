"use client";
import { usePathname } from "next/navigation";
import Footer from "@/components/common/Footer";

export default function ConditionalFooter() {
  const pathname = usePathname();
  const hideHeader = pathname === "/signin" || pathname === "/termsconditions" || pathname === "/signup" || pathname === "/foregt-password" || pathname === "/reset-password" || pathname === "/manual-placement/register" || pathname === "/login-with-verification";
  if (hideHeader) return null;
  return <Footer />;
}
