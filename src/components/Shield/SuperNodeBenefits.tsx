'use client';
import React from 'react';
import Image from 'next/image';

const benefits = [
  {
    title: 'Earn Daily Rewards',
    desc: 'Generate passive income every day by participating in blockchain validation and ecosystem growth.',
    icon: '/images/shield/1.png',
  },
  {
    title: 'Locked-In Power Position',
    desc: 'Secure a fixed, long-term position in the network’s foundation with priority in future expansion and utilities.',
    icon: '/images/shield/2.png',
  },
  {
    title: 'Limited Availability',
    desc: 'Super Nodes are scarce and exclusive. Once they’re sold out, access is closed to the public.',
    icon: '/images/shield/3.svg',
  },
  {
    title: 'Priority Access To Ecosystem Projects',
    desc: 'Get early access to upcoming launches, token drops, and DeFi opportunities within the Layer 0 ecosystem.',
    icon: '/images/shield/4.svg',
  },
  {
    title: 'Cross-Chain Yield Potential',
    desc: 'Tap into rewards across multiple blockchains as the Layer 0 platform bridges the DeFi universe.',
    icon: '/images/shield/5.png',
  },
];

export default function SuperNodeBenefits() {
  return (
    <div className="bg-gradient-to-br from-[#dfeefb] to-[#c8e1f3] border border-[#ffffff] rounded-2xl p-6 md:p-10 max-w-7xl mx-auto mt-8">
      <h2 className="text-center text-[#315591] font-bold text-xl md:text-2xl mb-8">
        Advantages Of Becoming A Super Node Holder
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-start">
        {benefits.map((item, index) => (
          <div
            key={index}
            className="flex flex-col items-start text-[#315591] px-4"
          >
            <div className='flex items-center gap-2 mb-2'>
            <Image
              src={item.icon}
              alt={item.title}
              width={20}
              height={20}
              className=""
            />
            <h3 className="font-bold text-base">{item.title}</h3>
            </div>
            <p className="text-[#8ABAD8] text-sm leading-relaxed pl-7">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
