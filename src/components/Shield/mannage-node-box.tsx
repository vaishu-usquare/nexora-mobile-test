import Link from 'next/link'
import React from 'react'

const Mannagenodebox = () => {
    return (
        <>
            <div className="bg-gradient-to-r from-[#d8e8f5] to-[#e9f2fa] rounded-xl p-6 shadow-md  mx-auto my-8 text-center border border-[#d8e8f5]">
                <h3 className="text-[#315591] font-bold text-lg mb-2">
                    Own The Future Of DeFi — Guardian Nodes Available Now!
                </h3>
                <p className="text-[#8ABAD8] text-lg leading-relaxed mx-auto">
                    The Revolution Has Begun. The World’s Most Powerful Layer 0 Blockchain Is Here And Now Is Your Chance To Secure A Super Node.
                    Become A Foundational Part Of A Next-Gen Decentralized Ecosystem—Engineered For Massive Scalability, Seamless Cross-Chain
                    Connectivity, And Real-World Utility That’s Redefining DeFi.
                </p>

                <p className="text-[#8ABAD8] text-lg mt-2">
                    Don’t Just Watch The Future Unfold—
                    <span className="text-[#8ABAD8] font-semibold">Own A Piece Of It.</span>
                </p>
                <div className="mt-4">
                    <Link href={'/node'} className="bg-[#2f4c93] hover:bg-[#2f4c93]/90 text-white text-sm font-semibold px-6 py-2 rounded-full shadow">
                        Manage My Nodes
                    </Link>
                </div>
            </div>
        </>
    )
}

export default Mannagenodebox