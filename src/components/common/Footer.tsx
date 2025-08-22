


'use client';
import Link from 'next/link';
import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-t-[#a6cbe3] py-4 px-4">
      <div className="container mx-auto flex flex-col sm:flex-row justify-between items-center text-center sm:text-left">
        <p className="text-[#1f3c78] text-sm font-semibold">
          Copyright © 2025 Nexora. All Rights Reserved.
        </p>
        <div className="flex space-x-4 mt-2 sm:mt-0 text-sm font-semibold">
          <Link href="#" className="text-[#1f3c78] hover:underline">
            Terms Of Use
          </Link>
          <Link href="#" className="text-[#1f3c78] hover:underline">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}