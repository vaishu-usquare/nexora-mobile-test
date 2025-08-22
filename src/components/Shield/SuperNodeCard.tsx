import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface SuperNodeCardProps {
  price: string;
  dateOfPurchase: string;
  orderId: string; // displayed order identifier (purchase id truncated)
  nftId: string;
  status: string;
  amountMinted: string;
  deposited: string;
  maxDeposit: string;
  progress: number; // 0-100
  onManage?: () => void;
  manageDisabled?: boolean;
  product?: string; // added optional product
  manageTokenId?: string; // real token id (lastTokenId) to use for navigation
}

const SuperNodeCard: React.FC<SuperNodeCardProps> = ({
  price,
  dateOfPurchase,
  orderId,
  nftId,
  status,
  amountMinted,
  deposited,
  maxDeposit,
  progress,
  onManage,
  product = 'Ignite', // default value to preserve previous UI
  manageDisabled = true,
  manageTokenId,
}) => {
  const router = useRouter();

  const handleManage = () => {
    // Use lastTokenId if provided, otherwise fall back to orderId
    const targetId = manageTokenId || orderId;
    router.push(`/node/${targetId}`);
    if (onManage) onManage();
  };

  return (
    <div className="bg-white/60 rounded-2xl p-6 flex flex-col md:flex-row gap-6 shadow-md border border-white/30 backdrop-blur-[22.8px]">
      <div className="flex-shrink-0 flex items-center justify-center">
        <div className="relative w-[120px] h-[140px] md:w-[150px] md:h-[170px]">
          <Image
            src="/images/node-shield.png"
            alt="Node Shield"
            fill
            className="object-contain"
            priority
          />
          <div className="absolute inset-0 flex flex-col justify-center items-center text-center">
            <span className="font-bold text-white text-lg md:text-xl drop-shadow-md">{product}</span>
            <span className="font-semibold text-white text-base md:text-lg drop-shadow-md">{price}</span>
          </div>
        </div>
      </div>
      <div className="flex-1 flex flex-col gap-2 justify-between">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-x-4 gap-y-1 text-xs md:text-sm text-[#315591] font-semibold">
          <div>
            <div className="text-[#315591]/70 font-normal">Price</div>
            <div>{price}</div>
          </div>
          <div>
            <div className="text-[#315591]/70 font-normal">Date Of Purchase</div>
            <div>{dateOfPurchase}</div>
          </div>
          <div>
            <div className="text-[#315591]/70 font-normal">Order ID</div>
            <div>{orderId}</div>
          </div>
          <div>
            <div className="text-[#315591]/70 font-normal">NFT ID</div>
            <div>{nftId}</div>
          </div>
          <div>
            <div className="text-[#315591]/70 font-normal">Status</div>
            <div>{status}</div>
          </div>
          {/* <div>
            <div className="text-[#315591]/70 font-normal">Amount Minted</div>
            <div>{amountMinted}</div>
          </div> */}
        </div>

        <div className='flex flex-row items-end gap-6 '>
          <div className="w-[90%]">   <div className="flex flex-col md:flex-row md:items-center justify-between mt-4 gap-2 mb-4">
            {/* <div className="text-xs md:text-sm text-[#315591] font-semibold">
              Deposited <span className="text-[#315591]/70 font-normal">{deposited}</span>
            </div> */}
            <div className="text-xs md:text-sm text-[#315591] font-semibold">
              Max Deposit <span className="text-[#315591]/70 font-normal">{maxDeposit}</span>
            </div>
          </div>
            {/* <div className="w-full bg-white/80 rounded-full h-6 mt-2 flex items-center relative overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full rounded-full transition-all duration-500"
                style={{
                  width: `0%`,
                  background: 'transparent',
                }}
              />
              <div className="w-full text-center z-10 font-bold text-[#315591] text-base">
                0%
              </div>
            </div> */}
          </div>
          <div className="flex justify-end  mt-4">
            <button
              className="bg-[#e6eefc] text-[#315591] font-semibold px-6 py-2 rounded-lg shadow-sm disabled:opacity-60 disabled:cursor-not-allowed transition"
              onClick={handleManage}
            >
              Manage
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperNodeCard;