"use client";
import { usePathname } from "next/navigation";
import Header from "@/components/common/Header";

export default function ConditionalHeader() {
  const pathname = usePathname();
  const hideHeader = pathname === "/signin" || pathname === "/termsconditions" || pathname === "/signup" || pathname === "/foregt-password" || pathname === "/reset-password" || pathname === "/manual-placement/register" || pathname === "/login-with-verification";
  if (hideHeader) return null;
  return <Header />;
}
