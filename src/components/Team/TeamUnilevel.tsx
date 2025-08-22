import React from 'react';
import { FaStar } from 'react-icons/fa';

const TeamUnilevel = () => {
  return (
    <div className="w-full rounded-[20px] bg-gradient-to-r from-[#d5e6f5] to-[#e9f1f9] px-6 py-4 border border-white/30 shadow-md">
      <div className="flex items-center justify-between max-w-5xl mx-auto">
        <div className="flex items-center gap-2 text-[#1f3c78] font-semibold text-[18px]">
          <FaStar className="text-[#1f3c78] text-lg" />
          <span>Current Rank</span>
        </div>

        <div className="flex-1 px-6 relative text-center">
          <div className="absolute top-1/2 left-0 right-0 border-t border-dashed border-[#1f3c78] opacity-40 transform -translate-y-1/2"></div>
          <span className="relative bg-gradient-to-r from-[#d5e6f5] to-[#e9f1f9] text-white font-medium text-[14px] px-4">
            Check Ranking Progress
          </span>
        </div>

        <div className="flex items-center gap-2 text-[#1f3c78] font-semibold text-[18px]">
          <span>Next Rank</span>
          <FaStar className="text-[#1f3c78] text-lg" />
        </div>
      </div>
    </div>
  );
};

export default TeamUnilevel;