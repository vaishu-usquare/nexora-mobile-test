import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendResetLink, clearError } from '../features/auth/authSlice';
import { RootState, AppDispatch } from '../store';
import { useToast } from '../components/common/ToastContainer';

interface ForgotPasswordData {
  email: string;
}

export const useForgotPassword = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { showSuccess, showError } = useToast();
  const [formData, setFormData] = useState<ForgotPasswordData>({
    email: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { loading, error } = useSelector((state: RootState) => state.auth);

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
      console.log('Forgot password already in progress, ignoring submission');
      return;
    }

    // Validation
    if (!formData.email) {
      showError('Please enter your email address');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showError('Please enter a valid email address');
      return;
    }
    
    try {
      setIsSubmitting(true);
      console.log('Forgot password - Submitting email:', formData.email);
      
      const resultAction = await dispatch(sendResetLink(formData.email));
      console.log('Forgot password - Result action:', resultAction);
      
      if (sendResetLink.fulfilled.match(resultAction)) {
        console.log('Forgot password - Success');
        showSuccess('Password reset link sent to your email address');
        setFormData({ email: '' }); // Clear form
      } else {
        console.log('Forgot password - Failed:', resultAction.error);
        const errorMessage = resultAction.payload as string || 'Failed to send reset link';
        showError(errorMessage);
      }
    } catch (error) {
      console.error('Forgot password failed:', error);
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