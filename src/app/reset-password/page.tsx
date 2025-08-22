"use client";
import Image from 'next/image'
import Link from 'next/link'
import React, { useState, Suspense } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import { useResetPassword } from '../../hooks/useResetPassword'

const ResetPasswordContent = () => {
    const { formData, loading, handleChange, handleSubmit } = useResetPassword();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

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
                            <h2 className="text-4xl font-semibold mb-4 text-center">Reset Password</h2>
                            <p className="text-center text-base text-white mb-6">
                                Enter your new password
                            </p>

                            <div className="flex justify-between mb-2">
                                <label htmlFor="password" className="text-sm text-white font-semibold">New Password</label>
                            </div>
                            <div className="relative mb-6">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="********"
                                    className="input-style pr-10"
                                    autoComplete="new-password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-2 text-white opacity-60"
                                >
                                    {showPassword ? <FiEyeOff /> : <FiEye />}
                                </button>
                            </div>

                            <div className="flex justify-between mb-2">
                                <label htmlFor="confirmPassword" className="text-sm text-white font-semibold">Confirm Password</label>
                            </div>
                            <div className="relative mb-6">
                                <input
                                    type={showConfirm ? 'text' : 'password'}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="********"
                                    className="input-style pr-10"
                                    autoComplete="new-password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirm(!showConfirm)}
                                    className="absolute right-3 top-2 text-white opacity-60"
                                >
                                    {showConfirm ? <FiEyeOff /> : <FiEye />}
                                </button>
                            </div>

                            <div className="flex justify-center mb-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="cursor-pointer w-auto py-2 px-4 rounded-full bg-white font-bold disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    <span className="bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent">
                                        {loading ? 'Resetting...' : 'Submit'}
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
            <style jsx>{`
        .input-style {
          width: 100%;
          padding: 0.5rem 1rem;
          margin-bottom: 1rem;
          border-radius: 0.5rem;
          background-color: #0000001C;
          border: none;
          color: white;
        }
        .input-style::placeholder {
          color: rgba(255, 255, 255, 0.6);
        }
      `}</style>
        </div>
    )
}

const ResetPassword = () => {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-white">Loading...</div>
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    );
}

export default ResetPassword
