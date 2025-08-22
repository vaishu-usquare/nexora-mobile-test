'use client'
import React, { useState } from "react";
import TeamStructure from "./TeamStructure";
import TabDirects from "./TabDirects";
// import TabDirects from "./TabDirects";
// import TeamVolume from "./TeamVolume";
// import TeamGenerations from "./TeamGenerations";
// import TeamUnilevel from "./TeamUnilevel";

const tabs = ["Structure", "Directs",
  
  // "Directs", "Volume", "Generations", "Unilevel"

];

export default function TeamTabs() {
  const [activeTab, setActiveTab] = useState("Structure");

  return (
    <div className="w-full">
      {/* Top Navigation Tabs */}
      <div className="flex justify-start py-4">
        <div className="flex flex-wrap justify-center items-center gap-3">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-sm md:text-base px-4 py-2 rounded-full border font-bold transition-all duration-300
                ${activeTab === tab
                  ? "bg-[#315591] border-[#7db2df] text-white"
                  : "bg-[#e0f3fe] border-white text-[#315591] hover:bg-[#eaf5fc]"}
              `}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Tab Section */}
      <div className="mt-4">
        <div className="">
          {activeTab === "Structure" && <TeamStructure />}
          {activeTab === "Directs" && <TabDirects />}
           {/*{activeTab === "Volume" && <TeamVolume />}
          {activeTab === "Generations" && <TeamGenerations />}
          {activeTab === "Unilevel" && <TeamUnilevel />} */}
        </div>
      </div>
    </div>
  );
}
