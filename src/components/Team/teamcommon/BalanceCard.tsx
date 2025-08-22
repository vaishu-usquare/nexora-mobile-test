'use client';
import React from "react";

export default function BalanceCard() {
  return (
    <div className="bg-gradient-to-b from-[#e3f0f9] to-[#c9e1f2] rounded-2xl p-6 w-full max-w-5xl mx-auto shadow-md">
      {/* Date Range */}
      <h2 className="text-center text-[#1f3c78] font-bold text-xl mb-6">
        21 Jul – 28 Jul 25
      </h2>

      {/* Balance Blocks */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        {/* Initial Balance */}
        <div className="text-center flex-1">
          <h3 className="text-[#1f3c78] font-semibold text-xl mb-2">Initial Balance</h3>
          <div className="flex justify-center gap-12">
            <div className="text-center">
              <p className="text-[#8fb0cd] font-medium text-sm">Left Team</p>
              <p className="text-[#1f3c78] font-semibold text-lg mt-1">0</p>
            </div>
            <div className="text-center">
              <p className="text-[#8fb0cd] font-medium text-sm">Right Team</p>
              <p className="text-[#1f3c78] font-semibold text-lg mt-1">0</p>
            </div>
          </div>
        </div>

        {/* New Balance */}
        <div className="text-center flex-1">
          <h3 className="text-[#1f3c78] font-semibold text-xl mb-2">New Balance</h3>
          <div className="flex justify-center gap-12">
            <div className="text-center">
              <p className="text-[#8fb0cd] font-medium text-sm">Left Team</p>
              <p className="text-[#1f3c78] font-semibold text-lg mt-1">0</p>
            </div>
            <div className="text-center">
              <p className="text-[#8fb0cd] font-medium text-sm">Right Team</p>
              <p className="text-[#1f3c78] font-semibold text-lg mt-1">0</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
