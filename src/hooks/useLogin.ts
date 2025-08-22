import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, clearError } from '../features/auth/authSlice';
import { RootState, AppDispatch } from '../store';
import { useRouter } from 'next/navigation';
import { useToast } from '../components/common/ToastContainer';

interface LoginCredentials {
  email: string;
  password: string;
}

export const useLogin = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const [formData, setFormData] = useState<LoginCredentials>({
    email: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { loading, error, user } = useSelector((state: RootState) => state.auth);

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
      console.log('Login already in progress, ignoring submission');
      return;
    }
    
    try {
      setIsSubmitting(true);
      console.log('Login - Submitting credentials:', formData);
      
      const resultAction = await dispatch(login(formData));
      console.log('Login - Result action:', resultAction);
      
      if (login.fulfilled.match(resultAction)) {
        console.log('Login - Success, user data:', resultAction.payload);
        showSuccess('Login successful! Welcome back.');
        // Login successful, redirect to dashboard
        router.push('/home');
      } else {
        console.log('Login - Failed:', resultAction.error);
        console.log('Login - Error payload:', resultAction.payload);
        const errorMessage = resultAction.payload as string || 'Login failed. Please try again.';
        showError(errorMessage);
      }
    } catch (error) {
      console.error('Login failed:', error);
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
    user,
    handleChange,
    handleSubmit,
    resetError,
  };
};