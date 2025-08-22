import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter, useSearchParams } from 'next/navigation';
import { resetPassword, clearError } from '../features/auth/authSlice';
import { RootState, AppDispatch } from '../store';
import { useToast } from '../components/common/ToastContainer';

interface ResetPasswordData {
  password: string;
  confirmPassword: string;
}

export const useResetPassword = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showSuccess, showError } = useToast();
  
  const [formData, setFormData] = useState<ResetPasswordData>({
    password: '',
    confirmPassword: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { loading, error } = useSelector((state: RootState) => state.auth);

  // Get token from URL parameters
  const token = searchParams.get('token');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent multiple submissions
    if (isSubmitting || loading) {
      console.log('Reset password already in progress, ignoring submission');
      return;
    }

    // Validation
    if (!formData.password || !formData.confirmPassword) {
      showError('Please fill in all fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      showError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      showError('Password must be at least 8 characters long');
      return;
    }

    // Additional password validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
    if (!passwordRegex.test(formData.password)) {
      showError('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character');
      return;
    }
    
    try {
      setIsSubmitting(true);
      console.log('Reset password - Submitting with token:', token);
      
      if (!token) {
        showError('Invalid reset link. Please request a new password reset.');
        return;
      }
      
      const resultAction = await dispatch(resetPassword({ 
        token, 
        newPassword: formData.password 
      }));
      console.log('Reset password - Result action:', resultAction);
      
      if (resetPassword.fulfilled.match(resultAction)) {
        console.log('Reset password - Success');
        showSuccess('Password reset successfully! You can now login with your new password.');
        // Redirect to login page after a short delay
        setTimeout(() => {
          router.push('/signin');
        }, 2000);
      } else {
        console.log('Reset password - Failed:', resultAction.error);
        const errorMessage = resultAction.payload as string || 'Failed to reset password';
        showError(errorMessage);
      }
    } catch (error) {
      console.error('Reset password failed:', error);
      showError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetError = () => {
    dispatch(clearError());
    setIsSubmitting(false);
  };

  return {
    formData,
    loading: loading || isSubmitting,
    error,
    handleChange,
    handleSubmit,
    resetError,
  };
}; 