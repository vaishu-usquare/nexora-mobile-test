import React from 'react'
import Image from "next/image";
import { Plus } from "lucide-react";

export default function TeamTree() {
  return (
    <>
   <div className="arrow_img">
          <Image
            src="/images/arrow.png"
            alt="Arrow"
            width={500}
            height={30}
            className="m-auto"
          />
        </div>
        <div className="flex justify-between items-center mt-6 max-w-3xl m-auto">

          <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 w-72 text-center shadow-lg relative">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full overflow-hidden bg-gray-400">
              <div className="w-full h-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center">
                <Image
                  src="/images/user.png"
                  alt="Profile"
                  width={64}
                  height={64}
                  className="object-cover w-full h-full"
                />
              </div>
            </div>
            <h3 className="text-lg font-medium text-[#315591] mb-6">Kashish04</h3>
            <div className="flex justify-between text-center">
              <div>
                <div className="text-[#8ABAD8] text-sm mb-1">Left Team</div>
                <div className="text-[#315591] font-bold text-lg">0 CV</div>
              </div>  
              <div>
                <div className="text-[#8ABAD8] text-sm mb-1">Right Team</div>
                <div className="text-[#315591] font-bold text-lg">0 CV</div>
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 w-72 flex items-center text-center shadow-lg relative justify-center min-h-[232px]">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex m-auto items-center justify-center border-2 border-blue-400/30">
              <Plus className="w-8 h-8 text-blue-500" strokeWidth={1.5} />
            </div>
          </div>
        </div>


        <div className='flex justify-between items-center mt-6 max-w-6xl m-auto'>

          <div className='max-w-4xl m-auto'>
            <div className="arrow_img">
              <Image
                src="/images/arrow.png"
                alt="Arrow"
                width={350}
                height={30}
                className="m-auto"
              />
            </div>
            <div className="flex justify-between items-center mt-6 m-auto">

              <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-4 w-32 text-center shadow-lg relative" style={{minHeight: '100px', maxHeight: '100px'}}>
                <div className="w-8 h-8 mx-auto mb-3 rounded-full overflow-hidden bg-gray-400">
                  <div className="w-full h-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center">
                    <Image
                      src="/images/user.png"
                      alt="Profile"
                      width={44}
                      height={44}
                      className="object-cover w-full h-full"
                    />
                  </div>
                </div>
                <h4 className="text-md font-medium text-[#315591]">Kashish04</h4>

              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-4 w-32 flex items-center text-center shadow-lg relative justify-center" style={{minHeight: '100px', maxHeight: '100px'}}>
                <div className="w-8 h-8 bg-blue-500/20 rounded-full flex m-auto items-center justify-center border-2 border-blue-400/30">
                  <Plus className="w-6 h-6 text-blue-500" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </div>
          <div className='max-w-4xl m-auto' >
            <div className="arrow_img">
              <Image
                src="/images/arrow.png"
                alt="Arrow"
                width={350}
                height={30}
                className="m-auto"
              />
            </div>
            <div className="flex justify-between items-center mt-6 m-auto">

              <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 w-32 text-center shadow-lg relative" style={{minHeight: '100px', maxHeight: '100px'}}>
                <div className="w-8 h-8 mx-auto mb-3 rounded-full overflow-hidden bg-gray-400">
                  <div className="w-full h-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center">
                    <Image
                      src="/images/user.png"
                      alt="Profile"
                      width={44}
                      height={44}
                      className="object-cover w-full h-full"
                    />
                  </div>
                </div>
                <h4 className="text-md font-medium text-[#315591]">Kashish04</h4>

              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 w-32 flex items-center text-center shadow-lg relative justify-center" style={{minHeight: '100px', maxHeight: '100px'}}>
                <div className="w-8 h-8 bg-blue-500/20 rounded-full flex m-auto items-center justify-center border-2 border-blue-400/30">
                  <Plus className="w-6 h-6 text-blue-500" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </div>
        </div>
        </>
  );
}