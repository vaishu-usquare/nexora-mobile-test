"use client";
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { useForgotPassword } from '../../hooks/useForgotPassword'

const ForgotPassword = () => {
  const { formData, loading, handleChange, handleSubmit } = useForgotPassword();

  return (
    <div className="min-h-screen">
      <div className="container mx-auto ">
        <div className="header-signin py-4">
          <Link href="/" className="flex items-center">
            <Image src="/images/sign-logo.png" alt="Logo" width={120} height={40} />
          </Link>
        </div>

        <div className="flex items-center justify-center h-screen">
          <div className="flex items-center justify-center">
            <form
              onSubmit={handleSubmit}
              className="bg-white/10 backdrop-blur-md p-10 rounded-xl shadow-lg w-[480px] text-white"
              style={{ boxShadow: '0px 0px 24px 0px #00000073' }}
            >
              <h2 className="text-4xl font-semibold mb-4 text-center">Forgot Password</h2>
              <p className="text-center text-base text-white mb-6">
                Enter your email to reset your password
              </p>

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

              <div className="flex justify-center mb-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="cursor-pointer w-auto py-2 px-4 rounded-full bg-white font-bold disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <span className="bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent">
                    {loading ? 'Sending...' : 'Submit'}
                  </span>
                </button>
              </div>

              <div className="text-center">
                <Link href="/signin" className="text-white/60 hover:text-white transition-colors">
                  Back to Sign In
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
