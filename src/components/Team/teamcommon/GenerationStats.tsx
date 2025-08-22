'use client';
import React from 'react';

const generations = [
  { label: "Generation 1", total: 0, today: 0, weekly: 0, monthly: 0 },
  { label: "Generation 2", total: 0, today: 0, weekly: 0, monthly: 0 },
  { label: "Generation 3", total: 0, today: 0, weekly: 0, monthly: 0 },
];

export default function GenerationStats() {
  return (
    <div className="space-y-4 mx-auto">
      {generations.map((gen, index) => (
        <div
          key={index}
          className="bg-gradient-to-b from-[#e3f0f9] to-[#c9e1f2] rounded-2xl px-6 py-6 shadow-sm"
        >
          {/* Title */}
          <div className="text-center mb-4">
            <h2 className="text-[#1f3c78] font-bold text-xl">{gen.label}</h2>
            <p className="text-[#1f3c78] font-medium text-base mt-1">Total : {gen.total}</p>
          </div>

          {/* Stats Row */}
          <div className="flex justify-between px-4 text-center">
            <div>
              <p className="text-[#8fb0cd] text-sm font-semibold">Today</p>
              <p className="text-[#1f3c78] text-lg font-semibold mt-1">{gen.today}</p>
            </div>
            <div>
              <p className="text-[#8fb0cd] text-sm font-semibold">Weekly</p>
              <p className="text-[#1f3c78] text-lg font-semibold mt-1">{gen.weekly}</p>
            </div>
            <div>
              <p className="text-[#8fb0cd] text-sm font-semibold">Monthly</p>
              <p className="text-[#1f3c78] text-lg font-semibold mt-1">{gen.monthly}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
