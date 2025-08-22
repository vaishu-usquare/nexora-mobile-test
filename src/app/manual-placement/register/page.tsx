"use client";
import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import axios from 'axios';
import { API_BASE_URL } from '@/config/api';
import CountrySelectorModal from '@/components/common/CountrySelectorModal';
import Link from 'next/link';
import Image from 'next/image';

interface FormData {
  parentUniqueUserId: string;
  position: 'left' | 'right';
  email: string;
  confirmEmail: string;
  password: string;
  confirmPassword: string;
  gender: string;
  username: string;
  firstName: string;
  lastName: string;
  streetAndHouseNumber: string;
  postalCode: string;
  city: string;
  country: string;
  referredBy: string; // sponsor id same as parent for manual placement context
}

// Moved the component logic into an inner component so we can wrap it with <Suspense />
function ManualPlacementRegisterInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { user } = useSelector((s: RootState) => s.auth);
  const token = user?.token;

  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [validation, setValidation] = useState<Record<string,string>>({});
  const [gender, setGender] = useState('Female');
  const parentId = params.get('parent') || '';
  const position = (params.get('position') as 'left' | 'right') || 'left';

  const [form, setForm] = useState<FormData>({
    parentUniqueUserId: parentId,
    position,
    email: '',
    confirmEmail: '',
    password: '',
    confirmPassword: '',
    gender: 'Female',
    username: '',
    firstName: '',
    lastName: '',
    streetAndHouseNumber: '',
    postalCode: '',
    city: '',
    country: '',
    referredBy: parentId,
  });

  useEffect(() => {
    if (!token) router.push('/signin');
  }, [token, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setValidation(v => ({ ...v, [name]: '' }));
  };

  const validatePosition = useCallback(async () => {
    if (!parentId || !position) {
      setError('Invalid placement parameters.');
      return false;
    }
    try {
      setLoading(true);
      const res = await axios.post(
        `${API_BASE_URL}/manual-placement/validate-position`,
        { parentUniqueUserId: parentId, position },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.data?.available === false) {
        setError(res.data?.message || 'Selected position is no longer available.');
        return false;
      }
      setSuccess('Position validated.');
      return true;
    } catch (error: unknown) {
      setError('Failed to validate position.');
      return false;
    } finally {
      setLoading(false);
    }
  }, [parentId, position, token]);

  useEffect(() => {
    validatePosition();
  }, [validatePosition]);

  const validateStep = async (): Promise<boolean> => {
    setError(null); setSuccess(null);
    switch (step) {
      case 1:
        return await validatePosition();
      case 2:
        if (!form.email) { setValidation({ email: 'Email required' }); return false; }
        if (!form.confirmEmail || form.email !== form.confirmEmail) { setValidation({ confirmEmail: 'Emails do not match' }); return false; }
        return true;
      case 3: {
        if (!form.password) { setValidation({ password: 'Password required' }); return false; }
        if (form.password !== form.confirmPassword) { setValidation({ confirmPassword: 'Passwords do not match' }); return false; }
        const strong = /[A-Z]/.test(form.password) && /\d/.test(form.password) && /[!@#$%^&*(),.?":{}|<>]/.test(form.password) && form.password.length >= 8;
        if (!strong) { setValidation({ password: 'Weak password' }); return false; }
        return true; }
      case 4: {
        const fields: (keyof FormData)[] = ['username','firstName','lastName','streetAndHouseNumber','postalCode','city','country'];
        const errs: Record<string,string> = {};
        fields.forEach(f => { if (!form[f]) errs[f] = 'Required'; });
        if (Object.keys(errs).length) { setValidation(errs); return false; }
        return true; }
      default:
        return true;
    }
  };

  const next = async () => {
    if (loading) return;
    const ok = await validateStep();
    if (!ok) return;
    if (step === 4) {
      // register
      try {
        setLoading(true);
        const payload = { ...form, gender };
        await axios.post(`${API_BASE_URL}/manual-placement/register`, payload, { headers: { Authorization: `Bearer ${token}` } });
        setSuccess('User registered successfully. Redirecting...');
        setTimeout(() => { router.push('/team'); }, 1600);
      } catch (e: unknown) {
        const error = e as { response?: { data?: { message?: string } } };
        setError(error?.response?.data?.message || 'Registration failed');
      } finally { setLoading(false); }
    } else {
      setStep(s => s + 1);
    }
  };

  const back = () => { if (step > 1) setStep(s => s - 1); };

  const hasUppercase = /[A-Z]/.test(form.password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(form.password);
  const hasNumber = /\d/.test(form.password);
  const hasMinLength = form.password.length >= 8;

  return (
    <div className="min-h-screen bg-cover bg-center flex flex-col">
      <div className="container mx-auto py-4 px-4">
        <Link href="/" className="flex items-center">
          <Image src="/images/sign-logo.png" alt="Logo" width={120} height={40} />
        </Link>
      </div>
      <div className="flex-grow flex justify-center items-center px-4">
        <div className="bg-white/10 backdrop-blur-md p-4 sm:p-6 md:p-8 rounded-xl shadow-lg text-white w-full max-w-[480px] mx-auto" style={{ boxShadow: '0px 0px 24px 0px #00000073' }}>
          <h2 className="text-xl sm:text-2xl font-semibold text-center mb-4">Manual Placement Registration</h2>
          <p className="text-center text-xs mb-4">Parent: {parentId} | Position: {position.toUpperCase()}</p>
          {error && <div className="bg-red-500/20 text-red-200 p-3 mb-4 rounded-md text-sm">{error}</div>}
          {success && <div className="bg-green-500/20 text-green-200 p-3 mb-4 rounded-md text-sm">{success}</div>}

          {step === 1 && (
            <>
              <p className="text-sm mb-4">Confirm the position availability before proceeding.</p>
              <button onClick={next} disabled={loading} className="bg-white text-blue-900 font-bold py-2 px-6 rounded-full w-full disabled:opacity-70">
                <span className='bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent'>{loading ? 'VALIDATING...' : 'CONTINUE'}</span>
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <h3 className="text-lg font-semibold mb-4 text-center">User Email</h3>
              <label className="text-sm font-semibold mb-2 block">Email</label>
              <input name="email" value={form.email} onChange={handleChange} type="email" placeholder="Email" className="input-style" />
              {validation.email && <div className="text-red-300 text-xs -mt-2 mb-2">{validation.email}</div>}
              <label className="text-sm font-semibold mb-2 block">Confirm Email</label>
              <input name="confirmEmail" value={form.confirmEmail} onChange={handleChange} type="email" placeholder="Confirm Email" className="input-style" />
              {validation.confirmEmail && <div className="text-red-300 text-xs -mt-2 mb-2">{validation.confirmEmail}</div>}
              <div className="flex justify-between mt-4">
                <button onClick={back} className="text-white hover:underline">Back</button>
                <button onClick={next} disabled={loading} className="bg-white text-blue-900 font-bold py-2 px-6 rounded-full disabled:opacity-70">
                  <span className='bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent'>{loading ? '...' : 'CONTINUE'}</span>
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h3 className="text-lg font-semibold mb-4 text-center">Set Password</h3>
              <label className="text-sm font-semibold mb-2 block">Password</label>
              <div className="relative mb-4">
                <input name="password" value={form.password} onChange={handleChange} type={showPassword ? 'text':'password'} placeholder="********" className="input-style pr-10" />
                <button type="button" onClick={() => setShowPassword(p=>!p)} className="absolute right-3 top-2 text-white/70 text-xs">{showPassword? 'HIDE':'SHOW'}</button>
              </div>
              {validation.password && <div className="text-red-300 text-xs -mt-2 mb-2">{validation.password}</div>}
              <label className="text-sm font-semibold mb-2 block">Confirm Password</label>
              <div className="relative mb-6">
                <input name="confirmPassword" value={form.confirmPassword} onChange={handleChange} type={showConfirm ? 'text':'password'} placeholder="********" className="input-style pr-10" />
                <button type="button" onClick={() => setShowConfirm(p=>!p)} className="absolute right-3 top-2 text-white/70 text-xs">{showConfirm? 'HIDE':'SHOW'}</button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6 text-center text-white text-[10px] sm:text-xs">
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-4 h-4 rounded-full border-2 ${hasUppercase ? 'border-green-500 bg-green-500':'border-white'}`}></div>
                  <span>Upper</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-4 h-4 rounded-full border-2 ${hasSpecial ? 'border-green-500 bg-green-500':'border-white'}`}></div>
                  <span>Special</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-4 h-4 rounded-full border-2 ${hasNumber ? 'border-green-500 bg-green-500':'border-white'}`}></div>
                  <span>Number</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-4 h-4 rounded-full border-2 ${hasMinLength ? 'border-green-500 bg-green-500':'border-white'}`}></div>
                  <span>8+</span>
                </div>
              </div>
              <div className="flex justify-between">
                <button onClick={back} className="text-white hover:underline">Back</button>
                <button onClick={next} disabled={loading} className="bg-white text-blue-900 font-bold py-2 px-6 rounded-full disabled:opacity-70">
                  <span className='bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent'>{loading ? '...' : 'CONTINUE'}</span>
                </button>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h3 className="text-lg font-semibold mb-4 text-center">User Details</h3>
              <div className="flex justify-between bg-[#0000001C] p-1 rounded-xl mb-4">
                {['Male','Female','Others'].map(g => (
                  <button key={g} onClick={() => { setGender(g); setForm(f=>({...f, gender:g})); }} className={`w-full py-2 rounded-xl text-xs ${gender===g? 'bg-white font-bold':'text-white/80'}`}> <span className={`${gender===g?'bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent':''}`}>{g}</span></button>
                ))}
              </div>
              <label className="text-sm font-semibold mb-2 block">Username</label>
              <input name="username" value={form.username} onChange={handleChange} placeholder="Username" className="input-style" />
              {validation.username && <div className="text-red-300 text-xs -mt-2 mb-2">{validation.username}</div>}
              <label className="text-sm font-semibold mb-2 block">First name</label>
              <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="First name" className="input-style" />
              {validation.firstName && <div className="text-red-300 text-xs -mt-2 mb-2">{validation.firstName}</div>}
              <label className="text-sm font-semibold mb-2 block">Last name</label>
              <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="Last name" className="input-style" />
              {validation.lastName && <div className="text-red-300 text-xs -mt-2 mb-2">{validation.lastName}</div>}
              <label className="text-sm font-semibold mb-2 block">Street and house number</label>
              <input name="streetAndHouseNumber" value={form.streetAndHouseNumber} onChange={handleChange} placeholder="Street and house number" className="input-style" />
              {validation.streetAndHouseNumber && <div className="text-red-300 text-xs -mt-2 mb-2">{validation.streetAndHouseNumber}</div>}
              <label className="text-sm font-semibold mb-2 block">Postal code</label>
              <input name="postalCode" value={form.postalCode} onChange={handleChange} placeholder="Postal code" className="input-style" />
              {validation.postalCode && <div className="text-red-300 text-xs -mt-2 mb-2">{validation.postalCode}</div>}
              <label className="text-sm font-semibold mb-2 block">City</label>
              <input name="city" value={form.city} onChange={handleChange} placeholder="City" className="input-style" />
              {validation.city && <div className="text-red-300 text-xs -mt-2 mb-2">{validation.city}</div>}
              <label className="text-sm font-semibold mb-2 block">Select Country</label>
              <CountrySelectorModal selected={form.country} onSelect={(c:string)=> setForm(f=>({...f,country:c}))} placeholder="Select Country" />
              {validation.country && <div className="text-red-300 text-xs -mt-2 mb-2">{validation.country}</div>}
              <div className="flex justify-between mt-4">
                <button onClick={back} className="text-white hover:underline">Back</button>
                <button onClick={next} disabled={loading} className="bg-white text-blue-900 font-bold py-2 px-6 rounded-full disabled:opacity-70">
                  <span className='bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent'>{loading ? 'REGISTERING...' : 'REGISTER'}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <style jsx>{`
        .input-style { width:100%; padding:0.5rem 1rem; margin-bottom:1rem; border-radius:0.5rem; background-color:#0000001C; border:none; color:white; }
        .input-style::placeholder { color:rgba(255,255,255,0.6); }
      `}</style>
    </div>
  );
}

export default function ManualPlacementRegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white">Loading...</div>}>
      <ManualPlacementRegisterInner />
    </Suspense>
  );
}
