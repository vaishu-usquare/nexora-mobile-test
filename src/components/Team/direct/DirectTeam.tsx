import Image from "next/image";
import React from "react";
import { ArrowLeft } from "lucide-react";

// --- Types ---
export type TeamMember = {
  id: string | number;
  name: string;
  hasAlert?: boolean;
};

export default function DirectTeam({
  leftTitle = "Left Team",
  rightTitle = "Right Team",
  leftMembers,
  rightMembers,
  onUserClick,
  currentUserName,
  canGoBack = false,
  onGoBack,
}: {
  leftTitle?: string;
  rightTitle?: string;
  leftMembers: TeamMember[];
  rightMembers: TeamMember[];
  onUserClick?: (id: number) => void;
  currentUserName?: string;
  canGoBack?: boolean;
  onGoBack?: () => void;
}) {
  return (
    <section className="w-full max-w-[1200px] mx-auto p-4">
      {/* Navigation Header with Back Button */}
      {canGoBack && (
        <div className="flex items-center">
          <button
            onClick={onGoBack}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#315591] hover:bg-[#315591] rounded-lg transition-all duration-200 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
         
          </button>
          {/* {currentUserName && (
            <div className="ml-6 flex items-center">
              <div className="text-sm text-gray-600">
                Currently viewing: 
              </div>
              <div className="ml-2 px-3 py-1 bg-gray-100 rounded-lg">
                <span className="font-medium text-gray-800">{currentUserName}'s Team</span>
              </div>
            </div>
          )} */}
        </div>
      )}

      {/* Two-column wrapper with a vertical divider on larger screens */}
      <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        {/* vertical divider */}
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gray-200" />

        {/* LEFT SIDE */}
        <Side
          title={`${leftTitle}: ${leftMembers.length}`}
          members={leftMembers}
          align="left"
          onUserClick={onUserClick}
        />

        {/* RIGHT SIDE */}
        <Side
          title={`${rightTitle}: ${rightMembers.length}`}
          members={rightMembers}
          align="right"
          onUserClick={onUserClick}
        />
      </div>
    </section>
  );
}

function Side({
  title,
  members,
  align,
  onUserClick,
}: {
  title: string;
  members: TeamMember[];
  align: "left" | "right";
  onUserClick?: (id: number) => void;
}) {
  return (
    <div className="min-h-[280px]">
      <h2
        className={[
          "text-[18px] font-bold tracking-tight mb-4 text-[#315591]",
          align === "left" ? "text-right" : "text-left md:text-left",
        ].join(" ")}
      >
        {title}
      </h2>

      {/* EXACT: 4 items per row. If 5th comes, it wraps to next row. */}
      <ul
        className={[
          "grid grid-cols-4 gap-x-4 gap-y-6",
          align === "left" ? "justify-items-start" : "md:justify-items-end",
        ].join(" ")}
      >
        {members.length === 0 ? (
          <li className="col-span-4">
            <div className="text-center py-8">
              <p className="text-gray-500 text-sm">No team members found</p>
            </div>
          </li>
        ) : (
          members.map((m) => (
            <li key={m.id} className="w-[100px]">
              <MemberCard
                name={m.name}
                onClick={() => onUserClick && onUserClick(Number(m.id))}
              />
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

function MemberCard({
  name,
  onClick
}: {
  name: string;
  onClick?: () => void;
}) {
  return (
    <div
      className="flex flex-col items-center cursor-pointer hover:scale-105 hover:opacity-90 transition-all duration-200"
      onClick={onClick}
      title={onClick ? `Click to view ${name}'s details` : undefined}
    >
      <div className="relative">
        {/* Avatar circle */}
        <div
          className="w-12 h-12 rounded-full overflow-hidden bg-[#ffffff] p-2 flex items-center justify-center relative z-10 mb-2"
          style={{ boxShadow: "0 2px 8px rgba(49,85,145,0.08)" }}
        >
          {/* person icon */}
          <Image
            src="/images/user.png"
            alt="Profile"
            width={80}
            height={80}
            className="object-cover w-full h-full"
          />
        </div>

      </div>
      <div className="mt-2 w-full text-center">
        <p className="text-sm text-gray-900 font-medium max-w-[100px] truncate" title={name}>
          {name}
        </p>
      </div>
    </div>
  );
}

