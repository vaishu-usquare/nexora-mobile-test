"use client";
import Image from 'next/image';
import React, { useState } from 'react'

const LoginWithVerification = () => {
  const [code, setCode] = useState([' ', ' ', ' ', ' ', ' ', ' ', ' ']);
  
  const handleCodeChange = (index: number, value: string) => {
    if (value.length <= 1) {
      const newCode = [...code];
      newCode[index] = value;
      setCode(newCode);
      
      // Auto focus next input
      if (value && index < 6) {
        const nextInput = document.getElementById(`code-${index + 1}`);
        nextInput?.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleSendCode = () => {
    // Handle send code logic
    console.log('Sending code...');
  };

  const handleConfirm = () => {
    // Handle confirmation logic
    const verificationCode = code.join('');
    console.log('Verification code:', verificationCode);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1 text-2xl font-bold">
            <Image
              src="/images/logo.png"
              alt="Logo"
              width={140}
              height={40}
              className=""
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-center text-gray-800 font-semibold text-lg mb-8">
          SECURITY VERIFICATION
        </h1>

        {/* Form */}
        <div className="space-y-6">
          {/* Email verification code section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="text-gray-600 text-sm">Email verification code</label>
              <button 
                onClick={handleSendCode}
                className="text-[#315591] text-sm font-medium hover:text-[#315591]"
              >
                Send Code
              </button>
            </div>
            
            {/* Code input boxes */}
            <div className="flex gap-2 justify-center mb-4">
              {code.map((digit, index) => (
                <input
                  key={index}
                  id={`code-${index}`}
                  type="text"
                  value={digit}
                  onChange={(e) => handleCodeChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-12 text-center text-xl font-semibold border-2 border-gray-300 rounded-lg focus:border-[#315591] focus:outline-none text-[#315591]"
                  maxLength={1}
                />
              ))}
            </div>

            {/* Helper text */}
            <p className="text-gray-400 text-sm text-center">
              Enter the 7 digit code sent to alok@usquare.info
            </p>
          </div>

          {/* Confirm button */}
          <button
            onClick={handleConfirm}
            className="w-full bg-[#315591] text-white py-3 rounded-lg font-medium text-lg"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

export default LoginWithVerification