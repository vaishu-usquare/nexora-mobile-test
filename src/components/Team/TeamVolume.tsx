import React from 'react'
import TeamboxHead from './teamcommon/TeamboxHead'
import Teambox from './teamcommon/Teambox'
import BalanceCard from './teamcommon/BalanceCard'
import { useReferralStats } from '@/hooks/useReferralStats';

const TeamVolume = () => {
  const { stats } = useReferralStats();
  
  return (
    <>
      <div className="m-auto  w-full max-w-5xl">
        <div className="w-full">
          <TeamboxHead />
          <Teambox stats={stats} />
          <hr className='my-6'/>
          <BalanceCard/>
        </div>
      </div>
    </>
  )
}

export default TeamVolume