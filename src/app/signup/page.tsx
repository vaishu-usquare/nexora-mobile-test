'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import CountrySelectorModal from '@/components/common/CountrySelectorModal';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import { useSignup } from '@/hooks/useSignup';

export default function SignUpPage() {
    // Use the custom hook for signup functionality
    const {
        formData,
        step,
        gender,
        showPassword,
        showConfirm,
        loading,
        error,
        success,
        referrerInfo,
        validationErrors,
        setGender,
        setShowPassword,
        setShowConfirm,
        handleChange,
        nextStep,
        prevStep,
        resetError,
        extractReferralFromURL
    } = useSignup();

    // Redirect to home if already authenticated
    useAuthRedirect({ redirectAuthenticated: true, redirectTo: '/team' });

    // Extract referral from URL on component mount
    useEffect(() => {
        extractReferralFromURL();
    }, [extractReferralFromURL]);

    const hasUppercase = /[A-Z]/.test(formData.password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);
    const hasNumber = /\d/.test(formData.password);
    const hasMinLength = formData.password.length >= 8;

    return (
        <div className="min-h-screen bg-cover bg-center flex flex-col">
            <div className="container mx-auto py-4 px-4">
                <Link href="/" className="flex items-center">
                    <Image src="/images/sign-logo.png" alt="Logo" width={120} height={40} />
                </Link>
            </div>

            <div className="flex-grow flex justify-center items-center px-4">
                <div className="bg-white/10 backdrop-blur-md p-4 sm:p-6 md:p-8 rounded-xl shadow-lg text-white w-full max-w-[480px] mx-auto" style={{ boxShadow: '0px 0px 24px 0px #00000073' }}>
                    {step === 1 && (
                        <>
                            <h2 className="text-xl sm:text-2xl font-semibold text-center mb-6">Enter your Sponsor Id or Referral Code (Required)</h2>
                            {error && (
                                <div className="bg-red-500/20 text-red-200 p-3 mb-4 rounded-md flex justify-between items-center">
                                    <span>{error}</span>
                                    <button
                                        onClick={resetError}
                                        className="text-white text-sm hover:text-red-200"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            )}
                            {success && (
                                <div className="bg-green-500/20 text-green-200 p-3 mb-4 rounded-md">
                                    {success}
                                </div>
                            )}
                            {validationErrors.sponsorId && (
                                <div className="bg-red-500/20 text-red-200 p-3 mb-4 rounded-md">
                                    {validationErrors.sponsorId}
                                </div>
                            )}
                            <label className="text-sm font-semibold mb-2 block">Sponsor Id or Referral Code (Required)</label>
                            <input
                                name="referredBy"
                                value={formData.referredBy || ''}
                                onChange={handleChange}
                                placeholder="Enter your sponsor id or referral code (required)"
                                type="text"
                                className="input-style"
                                autoComplete="off"
                            />
                            <p className="text-xs text-gray-300 mt-1">
                                You must enter either a sponsor ID or referral code to continue
                            </p>
                            
                            {/* Show referrer information if available */}
                            {referrerInfo && (
                                <div className="bg-green-500/20 border border-green-500/30 rounded-md p-3 mt-3">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-green-200">
                                                Referred by: {referrerInfo.name}
                                            </p>
                                            <p className="text-xs text-green-300">
                                                Referral ID: {referrerInfo.id}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <button
                                onClick={nextStep}
                                disabled={loading || !formData.referredBy?.trim()}
                                className="bg-white text-blue-900 font-bold py-2 px-6 rounded-full mx-auto block mt-4 w-full sm:w-auto disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                <span className='bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent'>
                                    {loading ? 'VERIFYING...' : formData.referredBy?.trim() ? 'VERIFY REFERRAL/SPONSOR & CONTINUE' : 'ENTER SPONSOR ID OR REFERRAL CODE'}
                                </span>
                            </button>
                        </>
                    )}
                    {step === 2 && (

                        <div className="w-auto text-white">
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 text-center">Terms & Conditions</h2>
                            <h6 className="text-center text-sm sm:text-lg text-white font-semibold mb-6">
                               Independent Distributor Terms and Conditions, and Policies and Procedures
June 2025
                            </h6>
                            <hr />

                            <div className="text-xs text-center text-white uppercase mb-1 tracking-wide mt-6">
                                Independent Distributor Terms and Conditions and Policies and Procedures
                            </div>
                            <div className="text-xs text-center text-white mb-4">June 2025</div>

                            <div className="h-48 overflow-y-auto scrollbar-hide text-center text-sm text-white mb-4 space-y-3">
                                <p>
                                   These Terms and Conditions govern the business relationship between an Affiliate Marketing Company, operating under the brand NEXORA (herein referred to as "NEXORA" and/or "COMPANY") and you(the Independent Distributor). The NEXORA platform is available via the direct web link to the back office. The Nexora (hereinafter: "site"), is managed by NEXORA, LLC. Please read these Terms carefully before using the services described herein, and ensure you understand all parts included.
                                </p>
                                <p>
                                    By accessing and/or using The NEXORA website/platform, you expressly acknowledge and agree to be bound by our Company Terms and Conditions. You further agree that you are compliant with these Terms and Conditions, and Policies and Procedures as a condition of receiving and using a referral link. If you do not agree to any part of these Terms, Conditions, and/or Policies and Procedures, you must immediately discontinue any promotional activities. However, any activities conducted before such discontinuation, you shall remain fully responsible for your actions.
                                </p>
                            </div>

                            <div className="flex justify-between mt-4">
                                <button
                                    onClick={prevStep}
                                    className="text-white hover:underline"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={nextStep}
                                    disabled={loading}
                                    className="bg-white text-blue-900 font-bold py-2 px-6 rounded-full disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    <span className='bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent'>
                                        {loading ? 'VALIDATING...' : 'CONTINUE'}
                                    </span>
                                </button>
                            </div>
                        </div>
                    )}
                    {step === 3 && (
                        <>
                            <h2 className="text-xl sm:text-2xl font-semibold text-center mb-6">Enter your Email</h2>
                            {error && (
                                <div className="bg-red-500/20 text-red-200 p-3 mb-4 rounded-md flex justify-between items-center">
                                    <span>{error}</span>
                                    <button
                                        onClick={resetError}
                                        className="text-white text-sm hover:text-red-200"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            )}
                            <label className="text-sm font-semibold mb-2 block">Email</label>
                            <input
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                type="email"
                                className="input-style"
                                autoComplete="email"
                            />
                            <label className="text-sm font-semibold mb-2 block">Confirm Email</label>
                            <input
                                name="confirmEmail"
                                value={formData.confirmEmail}
                                onChange={handleChange}
                                placeholder="Confirm your email"
                                type="email"
                                className="input-style"
                                autoComplete="email"
                            />
                            <div className="flex justify-between mt-4">
                                <button
                                    onClick={prevStep}
                                    className="text-white hover:underline"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={nextStep}
                                    disabled={loading}
                                    className="bg-white text-blue-900 font-bold py-2 px-6 rounded-full disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    <span className='bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent'>
                                        {loading ? 'VALIDATING...' : 'CONTINUE'}
                                    </span>
                                </button>
                            </div>
                        </>
                    )}

                    {step === 4 && (
                        <>
                            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">Create your Password</h2>
                            {error && (
                                <div className="bg-red-500/20 text-red-200 p-3 mb-4 rounded-md flex justify-between items-center">
                                    <span>{error}</span>
                                    <button
                                        onClick={resetError}
                                        className="text-white text-sm hover:text-red-200"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            )}
                            <label className="block text-sm font-medium mb-1">Enter your Password</label>
                            <div className="relative mb-4">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="********"
                                    className="input-style pr-10"
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-2 text-white opacity-60"
                                >
                                    {showPassword ? <FiEyeOff /> : <FiEye />}
                                </button>
                            </div>

                            <label className="block text-sm font-medium mb-1">Confirm Password</label>
                            <div className="relative mb-6">
                                <input
                                    type={showConfirm ? 'text' : 'password'}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="********"
                                    className="input-style pr-10"
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirm(!showConfirm)}
                                    className="absolute right-3 top-2 text-white opacity-60"
                                >
                                    {showConfirm ? <FiEyeOff /> : <FiEye />}
                                </button>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6 text-center text-white text-xs sm:text-sm">
                                <div className="flex flex-col items-center gap-2">
                                    <div className={`w-5 h-5 rounded-full border-2 ${hasUppercase ? 'border-green-500 bg-green-500' : 'border-white'}`}></div>
                                    <span>Uppercase</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <div className={`w-5 h-5 rounded-full border-2 ${hasSpecial ? 'border-green-500 bg-green-500' : 'border-white'}`}></div>
                                    <span>Special letter</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <div className={`w-5 h-5 rounded-full border-2 ${hasNumber ? 'border-green-500 bg-green-500' : 'border-white'}`}></div>
                                    <span>Number</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <div className={`w-5 h-5 rounded-full border-2 ${hasMinLength ? 'border-green-500 bg-green-500' : 'border-white'}`}></div>
                                    <span>8+ Character</span>
                                </div>
                            </div>

                            <div className="flex justify-between">
                                <button
                                    onClick={prevStep}
                                    className="text-white hover:underline"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={nextStep}
                                    disabled={loading}
                                    className="bg-white text-blue-900 font-bold py-2 px-6 rounded-full disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    <span className='bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent'>
                                        {loading ? 'VALIDATING...' : 'CONTINUE'}
                                    </span>
                                </button>
                            </div>
                        </>
                    )}

                    {step === 5 && (
                        <>
                            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2">Welcome</h2>
                            <p className="text-center mb-6">Tell us about you</p>

                            {error && (
                                <div className="bg-red-500/20 text-red-200 p-3 mb-4 rounded-md flex justify-between items-center">
                                    <span>{error}</span>
                                    <button
                                        onClick={resetError}
                                        className="text-white text-sm hover:text-red-200"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            )}

                            {success && (
                                <div className="bg-green-500/20 text-green-200 p-3 mb-4 rounded-md">
                                    {success}
                                </div>
                            )}

                            <div className="flex justify-between bg-[#0000001C] p-1 rounded-xl mb-4">
                                {['Male', 'Female', 'Others'].map((g) => (
                                    <button
                                        key={g}
                                        onClick={() => setGender(g)}
                                        className={`w-full py-2 rounded-xl text-xs sm:text-sm ${gender === g ? 'bg-white font-bold' : 'text-white/80'}`}
                                        type="button"
                                    >
                                        <span className={`${gender === g ? 'bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent' : 'text-white/80'}`}>
                                            {g}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            <label className="text-sm font-semibold mb-2 block">Username</label>
                            <input
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="Username"
                                className="input-style"
                                autoComplete="username"
                            />
                            <label className="text-sm font-semibold mb-2 block">First name</label>
                            <input
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                placeholder="First name"
                                className="input-style"
                                autoComplete="given-name"
                            />
                            <label className="text-sm font-semibold mb-2 block">Last name</label>
                            <input
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                placeholder="Last name"
                                className="input-style"
                                autoComplete="family-name"
                            />
                            <label className="text-sm font-semibold mb-2 block">Street and house number</label>
                            <input
                                name="streetAndHouseNumber"
                                value={formData.streetAndHouseNumber}
                                onChange={handleChange}
                                placeholder="Street and house number"
                                className="input-style"
                                autoComplete="street-address"
                            />
                            <label className="text-sm font-semibold mb-2 block">Postal code</label>
                            <input
                                name="postalCode"
                                value={formData.postalCode}
                                onChange={handleChange}
                                placeholder="Postal code"
                                className="input-style"
                                autoComplete="postal-code"
                            />
                            <label className="text-sm font-semibold mb-2 block">City</label>
                            <input
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                placeholder="City"
                                className="input-style"
                                autoComplete="address-level2"
                            />
                            <label className="text-sm font-semibold mb-2 block">Select Country</label>
                            <CountrySelectorModal
                                selected={formData.country}
                                onSelect={(country: string) => handleChange({ target: { name: 'country', value: country } } as React.ChangeEvent<HTMLInputElement>)}
                                placeholder="Select your Country"
                            />

                            <div className="flex justify-between mt-4">
                                <button
                                    onClick={prevStep}
                                    className="text-white hover:underline"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={nextStep}
                                    disabled={loading}
                                    className="bg-white text-blue-900 font-bold py-2 px-6 rounded-full disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    <span className='bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent'>
                                        {loading ? 'REGISTERING...' : 'REGISTER'}
                                    </span>
                                </button>
                            </div>
                        </>
                    )}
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
    );
}