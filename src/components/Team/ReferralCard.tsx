"use client";
import Image from "next/image";
import React from "react";

// Define interfaces for the referral data structures
interface Level1Referral {
    username: string;
    profileImage: string;
}

interface Level2Referral {
    username: string;
    profileImage: string;
}

interface Level3Referral {
    username: string;
    profileImage: string;
}

interface ReferralCardProps {
    level: number;
    username: string;
    profileImage: string;
}

const referrals = {
    level1: [
        {
            username: "Alice",
            profileImage: "/images/user.png"
        },
        {
            username: "Bob",
            profileImage: "/images/user.png"
        },
        {
            username: "Charlie",
            profileImage: "/images/user.png"
        },
        {
            username: "David",
            profileImage: "/images/user.png"
        },
    ] as Level1Referral[],
    level2: [
        {
            username: "Eve",
            profileImage: "/images/user.png"
        },
        {
            username: "Frank",
            profileImage: "/images/user.png"
        },
    ] as Level2Referral[],
    level3: [
        {
            username: "Grace",
            profileImage: "/images/user.png"
        },
        {
            username: "Henry",
            profileImage: "/images/user.png"
        },
    ] as Level3Referral[],
};

export default function ReferralTree() {
    const ReferralCard: React.FC<ReferralCardProps> = ({ level, username, profileImage }) => (
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 w-32 text-center shadow-lg relative">
            <div className="w-8 h-8 mx-auto mb-3 rounded-full overflow-hidden bg-gray-400">
                <div className="w-full h-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center">
                    <Image
                        src={profileImage}
                        alt="Profile"
                        width={44}
                        height={44}
                        className="object-cover w-full h-full"
                    />
                </div>
            </div>
            <h4 className="text-md font-medium text-[#315591]">{username}</h4>
            <div className="mt-2">
                <span className="bg-[#315591] text-white text-xs px-2 py-1 rounded-full font-medium">
                    Level {level}
                </span>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen text-white p-4 md:p-8 flex flex-col items-center relative">
            {/* YOU Node */}
            <div className="mb-8">
                <div className="flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-white shadow-md">
                        <Image
                            src="/images/user.png"
                            alt="Profile"
                            width={96}
                            height={96}
                            className="object-cover w-full h-full"
                        />
                    </div>
                    <p className="mt-3 text-[#8ABAD8] text-sm">ID: 8001424</p>
                    <p className="text-2xl font-bold text-[#183865]">Kashish</p>
                    <p className="text-sm text-[#8ABAD8]">Unilevel + PO: <span className="font-semibold">0</span></p>
                </div>
            </div>

            {/* Connecting line from YOU to Level 1 */}
            <div className="w-0.5 h-8 bg-gray-400 mb-4"></div>

            {/* LEVEL 1 */}
            <div className="text-2xl mb-6 font-bold text-[#315591] text-center">
                LEVEL 1 - DIRECT REFERRALS
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 w-full max-w-6xl">
                {referrals.level1.length > 0 ? (
                    referrals.level1.map((ref, idx) => (
                        <ReferralCard
                            key={idx}
                            level={1}
                            username={ref.username}
                            profileImage={ref.profileImage}
                        />
                    ))
                ) : (
                    <div className="col-span-full text-center text-[#315591] py-8">
                        No Level 1 referrals found
                    </div>
                )}
            </div>

            {/* LEVEL 2 */}
            <div className="text-2xl mb-6 font-bold text-[#315591] text-center">
                LEVEL 2 - SECONDARY REFERRALS
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 w-full max-w-6xl">
                {referrals.level2.length > 0 ? (
                    referrals.level2.map((ref, idx) => (
                        <ReferralCard
                            key={idx}
                            level={2}
                            username={ref.username}
                            profileImage={ref.profileImage}
                        />
                    ))
                ) : (
                    <div className="col-span-full text-center text-[#315591] py-8">
                        No Level 2 referrals found
                    </div>
                )}
            </div>

            {/* LEVEL 3 */}
            <div className="text-2xl mb-6 font-bold text-[#315591] text-center">
                LEVEL 3 - TERTIARY REFERRALS
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-20 w-full max-w-6xl">
                {referrals.level3.length > 0 ? (
                    referrals.level3.map((ref, idx) => (
                        <ReferralCard
                            key={idx}
                            level={3}
                            username={ref.username}
                            profileImage={ref.profileImage}
                        />
                    ))
                ) : (
                    <div className="col-span-full text-center text-[#315591] py-8">
                        No Level 3 referrals found
                    </div>
                )}
            </div>
        </div>
    );
}
