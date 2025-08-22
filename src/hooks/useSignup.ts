import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { verifySponsorId, checkUsername, register, RegisterData, clearError, validateReferrer } from '../features/auth/authSlice';
import { RootState, AppDispatch } from '../store';
import { useRouter } from 'next/navigation';
import { useToast } from '../components/common/ToastContainer';
import { setUserData } from '../utils/storage';

interface SignupFormData {
  referredBy?: string;
  email: string;
  confirmEmail: string;
  password: string;
  confirmPassword: string;
  username: string;
  firstName: string;
  lastName: string;
  streetAndHouseNumber: string;
  postalCode: string;
  city: string;
  country: string;
}

export const useSignup = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { showSuccess, showError, showInfo } = useToast();
  const [step, setStep] = useState(1);
  const [gender, setGender] = useState('Female');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referrerInfo, setReferrerInfo] = useState<{ name: string; id: string } | null>(null);
  
  const [formData, setFormData] = useState<SignupFormData>({
    referredBy: undefined,
    email: '',
    confirmEmail: '',
    password: '',
    confirmPassword: '',
    username: '',
    firstName: '',
    lastName: '',
    streetAndHouseNumber: '',
    postalCode: '',
    city: '',
    country: '',
  });

  const { loading, error } = useSelector((state: RootState) => state.auth);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear validation errors when user starts typing
    setValidationErrors(prev => ({ ...prev, [name]: '' }));
    setSuccess(null);
  }, []);

  const validateStep = useCallback(async () => {
    setSuccess(null);
    setValidationErrors({});
    
    try {
      switch (step) {
        case 1: // Sponsor ID/Referral validation (required)
          if (!formData.referredBy?.trim()) {
            setValidationErrors({ referredBy: 'Sponsor ID or referral code is required' });
            showError('❌ Please enter a sponsor ID or referral code to continue');
            return false;
          }
          
          // If referredBy is provided, try referral validation first, then fallback to sponsor ID
          showInfo('Verifying referral...');
          
          // First try to validate as a referral
          const referralResult = await dispatch(validateReferrer(formData.referredBy));
          if (validateReferrer.fulfilled.match(referralResult)) {
            // Referral validation successful
            const referrerData = referralResult.payload;
            setReferrerInfo({
              name: referrerData.referrer || referrerData.name || 'Unknown',
              id: formData.referredBy
            });
            setSuccess(`Referral verified successfully! Referred by: ${referrerData.referrer || referrerData.name}`);
            showSuccess(`✅ Referral verified successfully! You are being referred by: ${referrerData.referrer || referrerData.name}`);
            return true;
          } else {
            // Referral validation failed, try sponsor ID validation
            showInfo('Referral not found, trying sponsor ID verification...');
            
            const sponsorResult = await dispatch(verifySponsorId(formData.referredBy));
            if (verifySponsorId.fulfilled.match(sponsorResult)) {
              setSuccess('Sponsor ID verified successfully!');
              showSuccess('✅ Sponsor ID verified successfully! You can proceed to the next step.');
              return true;
            } else {
              const errorMessage = sponsorResult.payload as string || 'Sponsor ID verification failed';
              setValidationErrors({ referredBy: errorMessage });
              showError(`❌ ${errorMessage}. Please check and try again.`);
              return false;
            }
          }
          
        case 2: // Terms & Conditions (static step - no validation needed)
          // User just needs to read and continue
          showSuccess('✅ Terms & Conditions accepted! You can proceed to the next step.');
          return true;
          
        case 3: // Email validation
          if (!formData.email.trim()) {
            setValidationErrors({ email: 'Email is required' });
            showError('Please enter your email address');
            return false;
          }
          
          if (!formData.confirmEmail.trim()) {
            setValidationErrors({ confirmEmail: 'Please confirm your email' });
            showError('Please confirm your email address');
            return false;
          }
          
          if (formData.email !== formData.confirmEmail) {
            setValidationErrors({ confirmEmail: 'Emails do not match' });
            showError('❌ Email addresses do not match. Please check and try again.');
            return false;
          }
          
          // Email format validation
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(formData.email)) {
            setValidationErrors({ email: 'Please enter a valid email address' });
            showError('❌ Please enter a valid email address format (e.g., user@example.com)');
            return false;
          }
          
          showSuccess('✅ Email validation successful! You can proceed to the next step.');
          return true;
          
        case 4: // Password validation
          if (!formData.password) {
            setValidationErrors({ password: 'Password is required' });
            showError('Please enter a password');
            return false;
          }
          
          if (!formData.confirmPassword) {
            setValidationErrors({ confirmPassword: 'Please confirm your password' });
            showError('Please confirm your password');
            return false;
          }
          
          if (formData.password !== formData.confirmPassword) {
            setValidationErrors({ confirmPassword: 'Passwords do not match' });
            showError('❌ Passwords do not match. Please check and try again.');
            return false;
          }
          
          // Password strength validation
          const hasUppercase = /[A-Z]/.test(formData.password);
          const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);
          const hasNumber = /\d/.test(formData.password);
          const hasMinLength = formData.password.length >= 8;
          
          if (!hasUppercase || !hasSpecial || !hasNumber || !hasMinLength) {
            setValidationErrors({ password: 'Password must be at least 8 characters with uppercase, number, and special character' });
            showError('❌ Password must be at least 8 characters and contain uppercase, number, and special character');
            return false;
          }
          
          showSuccess('✅ Password validation successful! You can proceed to the next step.');
          return true;
          
        case 5: // Final validation and username check
          if (!formData.username.trim()) {
            setValidationErrors({ username: 'Username is required' });
            showError('Please enter a username');
            return false;
          }
          
          // Username format validation
          const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
          if (!usernameRegex.test(formData.username)) {
            setValidationErrors({ username: 'Username must be 3-20 characters, letters, numbers, and underscores only' });
            showError('❌ Username must be 3-20 characters and contain only letters, numbers, and underscores');
            return false;
          }
          
          // Show loading message for username check
          showInfo('Checking username availability...');
          
          // Check username availability with Redux action
          const usernameResult = await dispatch(checkUsername(formData.username));
          if (checkUsername.fulfilled.match(usernameResult) && 
              usernameResult.payload.available) {
            showSuccess('✅ Username is available! You can proceed.');
          } else {
            setValidationErrors({ username: 'Username is not available' });
            const errorMessage = usernameResult.payload?.message || 'Username is not available';
            showError(`❌ ${errorMessage}. Please choose a different username.`);
            return false;
          }
          
          // Validate other required fields
          const requiredFields = {
            firstName: 'First name is required',
            lastName: 'Last name is required',
            streetAndHouseNumber: 'Street and house number is required',
            postalCode: 'Postal code is required',
            city: 'City is required',
            country: 'Country is required'
          };
          
          const newErrors: Record<string, string> = {};
          Object.entries(requiredFields).forEach(([field, message]) => {
            if (!formData[field as keyof SignupFormData]?.trim()) {
              newErrors[field] = message;
            }
          });
          
          if (Object.keys(newErrors).length > 0) {
            setValidationErrors(newErrors);
            const firstError = Object.values(newErrors)[0];
            showError(`❌ ${firstError}. Please fill in all required fields.`);
            return false;
          }
          
          showSuccess('✅ All validations passed! You can proceed to registration.');
          return true;
          
        default:
          return true;
      }
    } catch (err) {
      console.error('Validation error:', err);
      showError('Validation failed. Please try again.');
      return false;
    }
  }, [step, formData, dispatch, showSuccess, showError, showInfo]);

  const handleRegistration = useCallback(async () => {
    try {
      setIsSubmitting(true);
      // Prepare registration data - use the standardized RegisterData interface
      const registrationData: RegisterData = {
        ...formData,
        gender,
      };
      
      console.log('Registration - Submitting data:', registrationData);
      
      // Submit registration with Redux action
      const result = await dispatch(register(registrationData));
      
      console.log('Registration - Result action:', result);
      
      if (register.fulfilled.match(result)) {
        // Persist user data & token immediately for trial countdown
        const payload: any = result.payload;
        const token = payload?.data?.token;
        const userObj = payload?.data?.user;
        if (token && userObj) {
          const createdAt = userObj.createdAt || new Date().toISOString();
            try { localStorage.setItem('registrationCreatedAt', createdAt); } catch {}
          setUserData({ ...userObj, token, createdAt });
        }
        console.log('Registration - Success:', result.payload);
        setSuccess('Registration successful! Redirecting to login...');
        showSuccess('🎉 Registration successful! Welcome to Nexora! Redirecting to login...');
        
        // Redirect to signin page after successful registration
        setTimeout(() => {
          router.push('/signin');
        }, 2000);
      } else {
        console.log('Registration - Failed:', result.error);
        console.log('Registration - Error payload:', result.payload);
        const errorMessage = result.payload as string || 'Registration failed. Please try again.';
        showError(`❌ ${errorMessage}`);
      }
    } catch (err) {
      console.error('Registration failed:', err);
      showError('An unexpected error occurred during registration. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, gender, dispatch, router, showSuccess, showError]);

  const nextStep = useCallback(async () => {
    // Prevent multiple submissions
    if (isSubmitting || loading) {
      console.log('Step already in progress, ignoring submission');
      return;
    }
    
    const isValid = await validateStep();
    
    if (isValid) {
      if (step === 5) {
        // Final step - submit registration
        await handleRegistration();
      } else {
        setStep((prev) => prev + 1);
        setSuccess(null);
      }
    }
  }, [step, validateStep, handleRegistration, isSubmitting, loading]);
  
  const prevStep = useCallback(() => {
    setStep((prev) => prev - 1);
    setSuccess(null);
    setValidationErrors({});
  }, []);

  const resetError = useCallback(() => {
    dispatch(clearError());
    setValidationErrors({});
    setIsSubmitting(false);
  }, [dispatch]);

  // Function to extract and set referral ID from URL
  const extractReferralFromURL = useCallback(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const refParam = urlParams.get('ref');
      
      if (refParam && refParam.trim()) {
        setFormData(prev => ({
          ...prev,
          referredBy: refParam.trim()
        }));
        showInfo('Referral ID detected from URL and auto-filled!');
      }
    }
  }, [showInfo]);

  return {
    formData,
    step,
    gender,
    showPassword,
    showConfirm,
    loading: loading || isSubmitting,
    error,
    success,
    validationErrors,
    referrerInfo,
    setGender,
    setShowPassword,
    setShowConfirm,
    handleChange,
    nextStep,
    prevStep,
    resetError,
    extractReferralFromURL,
  };
};