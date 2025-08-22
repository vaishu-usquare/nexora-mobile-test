import React from 'react';

interface TeamboxHeadProps {
  country?: string;
  referrerId?: string;
  uniqueUserId?: string | number;
}

const TeamboxHead: React.FC<TeamboxHeadProps> = ({ country, referrerId, uniqueUserId }) => {
  return (
    <div className="flex justify-between items-start text-[#183865] mobile_container max-w-[630px] mx-auto">
      <div className="text-sm text-white">
        Country: <span className="text-[#183865] font-medium">{country || 'Loading...'}</span>
      </div>
      <div className="text-sm text-white">
        Sponsor: <span className="text-[#183865] font-medium">{referrerId || 'Loading...'}</span>
      </div>
      {/* <div className="text-sm text-white">
        User ID: <span className="text-[#183865] font-medium">{uniqueUserId || 'Loading...'}</span>
      </div> */}
    </div>
  );
};

export default TeamboxHead;