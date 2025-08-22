import React from 'react'
import GenerationStats from './teamcommon/GenerationStats'
import TeamboxHead from './teamcommon/TeamboxHead'
import Teambox from './teamcommon/Teambox'
import { useReferralStats } from '@/hooks/useReferralStats';

const TeamGenerations = () => {
  const { stats } = useReferralStats();
  
  return (
    <>
    <div className="m-auto  w-full max-w-5xl">
        <div className="w-full">
          <TeamboxHead />
          <Teambox stats={stats} />
   <hr className='my-6'/>
    <GenerationStats/>
            </div>
    </div>
    </>
  )
}

export default TeamGenerations