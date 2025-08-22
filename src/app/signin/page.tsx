'use client';

import React, { useState } from 'react';
import { useLogin } from '@/hooks/useLogin';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import Image from "next/image";
import Link from "next/link";

export default function SignInPage() {
  const { formData, loading, error, handleChange, handleSubmit, resetError } = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  
  // Redirect to home if already authenticated
  useAuthRedirect({ redirectAuthenticated: true, redirectTo: '/' });

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4">
        <div className="header-signin py-4">
          <Link href="/" className="flex items-center">
            <Image src="/images/sign-logo.png" alt="Logo" width={120} height={40} />
          </Link>
        </div>

        <div className="flex items-center justify-center min-h-[calc(100vh-120px)]">

          <div className="flex items-center justify-center w-full">
            <form 
              onSubmit={handleSubmit}
              className="bg-white/10 backdrop-blur-md p-6 sm:p-8 md:p-10 rounded-xl shadow-lg w-full max-w-[480px] text-white mx-4" 
              style={{ boxShadow: '0px 0px 24px 0px #00000073' }}
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold mb-4 text-center">Sign in</h2>
              <p className="text-center text-sm sm:text-base text-white mb-6">
                Welcome back to Nexora
              </p>
              
              {error && (
                <div className="bg-red-500/20 text-red-200 p-3 mb-4 rounded-md">
                  {error}
                  <button 
                    onClick={resetError} 
                    className="ml-2 text-white hover:text-red-100"
                  >
                    ×
                  </button>
                </div>
              )}
              <div className="flex justify-between mb-2">
                <label htmlFor="email" className="text-sm text-white font-semibold">Email</label>
              </div>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Nexon@gmail.com"
                className="w-full px-4 py-2 mb-4 rounded bg-[#0000001C] border-none text-white placeholder-white/60"
                required
                autoComplete="email"
              />

              <div className="relative mb-4">
                <div className="flex justify-between mb-2">
                  <label htmlFor="password" className="text-sm text-white font-semibold">Password</label>
                  <Link href='/foregt-password' className="text-right block text-sm text-white cursor-pointer">
                    Forgot Password?
                  </Link>
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="*******"
                  className="w-full px-4 py-2 pr-14 h-12 rounded bg-[#0000001C] border-none text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-[#315591]/40"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-[51px] -translate-y-1/2 right-3 w-9 h-9 rounded-full flex items-center justify-center bg-white/15 hover:bg-white/25 text-white/80 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
                >
                  {showPassword ? (
                    <span className="inline-flex">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12c1.322 3.72 4.79 6.428 8.964 6.428 1.54 0 3.007-.356 4.325-.99M6.228 6.228A10.45 10.45 0 0 1 10.898 5.57c4.174 0 7.642 2.708 8.964 6.428a10.523 10.523 0 0 1-1.307 2.318M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243" /></svg>
                    </span>
                  ) : (
                    <span className="inline-flex">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322c1.322 3.72 4.79 6.428 8.964 6.428 4.173 0 7.642-2.708 8.964-6.428.14-.392.14-.818 0-1.21-1.322-3.72-4.791-6.428-8.964-6.428-4.174 0-7.642 2.708-8.964 6.428-.14.392-.14.818 0 1.21Z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg>
                    </span>
                  )}
                </button>

              </div>
              <div className="flex justify-center mb-4">
                <button 
                  type="submit"
                  disabled={loading}
                  className="cursor-pointer w-full sm:w-auto py-2 px-4 rounded-full bg-white font-bold disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <span className="bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent">
                    {loading ? 'SIGNING IN...' : 'SIGN IN'}
                  </span>
                </button>
              </div>


              {/* <div className="text-center text-white/70 mb-4">or</div>
              <div className="flex justify-center">
                <button 
                  type="button" 
                  className="cursor-pointer px-4 mb-4 py-2 rounded-full bg-white font-bold flex items-center justify-center gap-2"
                >
                  <img
                    src="/images/google.png"
                    alt="Google"
                    className="w-5 h-5"
                  />
                  <span className="bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent">
                    Continue With Google
                  </span>
                </button>
              </div> */}

              <p className="text-center text-sm text-white">
                I don't have an account? <Link href="/signup" className="cursor-pointer">Sign up</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}