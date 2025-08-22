import React, { useState, useCallback, useRef } from 'react'
import TeamboxHead from './teamcommon/TeamboxHead'
import Teambox from './teamcommon/Teambox'
import Image from 'next/image'
import { Plus } from 'lucide-react'
import TreeControls from './TreeControls'
import dynamic from 'next/dynamic'
import { useReferralStats } from '../../hooks/useReferralStats'
import { useBinaryTree } from '../../hooks/useBinaryTree'
const ExactReferralTree = dynamic(() => import('./ExactReferralTree'), {
  ssr: false,
  loading: () => (
    <div className="text-center mb-4">
      <p className="text-sm text-gray-600">Loading referral tree...</p>
    </div>
  )
})
// import TeamTree from './TeamTree'

const TeamStructure = () => {
  const { stats, error } = useReferralStats();
  const { binaryTree } = useBinaryTree();
  const [navigationControls, setNavigationControls] = useState<any>(null);

  const handleNavigationChange = useCallback((controls: any) => {
    // Apply latest controls immediately so Teambox/TeamboxHead update as soon as data arrives
    setNavigationControls((prev: any) => (prev === controls ? prev : controls));
  }, []);

  if (error) {
    return (
      <div className="m-auto w-full max-w-5xl">
        <div className="text-center py-8">
          <div className="text-lg text-red-500">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="m-auto  w-full max-w-5xl mobile_container">
        <div className="w-full ">
          <TeamboxHead 
            country={(navigationControls?.currentNode?.country) || binaryTree?.country}
            referrerId={(navigationControls?.currentNode?.referrerId) || binaryTree?.referrerId}
            uniqueUserId={(navigationControls?.currentNode?.id) || binaryTree?.id}
          />
          <Teambox 
            stats={stats} 
            currentNode={navigationControls?.currentNode || (binaryTree as any)} 
            breadcrumbNodes={navigationControls?.breadcrumbNodes} 
          />
        </div>
         
        {/* Referral Tree Visualization */}
        <div className="w-full">
          <ExactReferralTree 
            stats={stats} 
            onNavigationChange={handleNavigationChange}
          />
        </div>
        {/* <div className="flex gap-4 my-6 justify-center">
          <div className="bg-red-400 text-white px-6 py-2 rounded-full text-sm font-medium shadow-md">
            User Not Verified
          </div>
          <div className="bg-red-400 text-white px-6 py-2 rounded-full text-sm font-medium shadow-md">
            Not Qualified Partner Rank
          </div>
        </div> */}

       

      


        {/* <TeamTree/> */}

        
      </div>
      <TreeControls navigationControls={navigationControls} />
      
    </>
  )
}

export default TeamStructure