import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import usersService from '@/services/usersService';
import './ActivationPage.css';

type Status = 'idle' | 'authenticating' | 'activating' | 'success' | 'error';

const ActivationPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, login } = useAuth();
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);

  const token = useMemo(() => {
    const urlToken = searchParams.get('token');
    if (urlToken) {
      sessionStorage.setItem('activationToken', urlToken);
      return urlToken;
    }
    const stored = sessionStorage.getItem('activationToken');
    return stored;
  }, [searchParams]);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid activation link.');
      return;
    }

    // If not authenticated, trigger IAM login
    if (!isAuthenticated && !isLoading) {
      setStatus('authenticating');
      login();
      return;
    }

    // Once authenticated, call activation endpoint
    if (isAuthenticated && token) {
      activate(token);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, isLoading, token]);

  const activate = async (tokenValue: string) => {
    setStatus('activating');
    setMessage(null);
    try {
      await usersService.activate(tokenValue);
      setStatus('success');
      sessionStorage.removeItem('activationToken');
      setTimeout(() => navigate('/'), 1800);
    } catch (error: any) {
      const apiMessage = error?.response?.data?.message || error?.response?.data?.Message;
      setMessage(apiMessage || 'Activation failed. Please request a new link.');
      setStatus('error');
    }
  };

  const renderContent = () => {
    switch (status) {
      case 'authenticating':
        return <p>Redirecting to IAM for authentication...</p>;
      case 'activating':
        return <p>Activating your account...</p>;
      case 'success':
        return (
          <>
            <h1>Account activated</h1>
            <p>You now have access based on your assigned role.</p>
            <p>Redirecting...</p>
          </>
        );
      case 'error':
        return (
          <>
            <h1>Activation failed</h1>
            <p>{message}</p>
            <button onClick={() => navigate('/')}>Go to Home</button>
          </>
        );
      default:
        return (
          <>
            <h1>Activate your account</h1>
            <p>Preparing activation...</p>
          </>
        );
    }
  };

  return (
    <div className="activation-page">
      <div className="card">{renderContent()}</div>
    </div>
  );
};

export default ActivationPage;
