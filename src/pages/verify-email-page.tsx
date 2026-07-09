import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { API_VERIFY_EMAIL } from '@/globals/constants/endpoints';

const VerifyEmailPage = () => {
  const [, setLocation] = useLocation();
  const token = new URLSearchParams(window.location.search).get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setStatus('error');
        setErrorMessage('Verification token is missing.');
        return;
      }

      try {
        const res = await apiRequest('GET', `${API_VERIFY_EMAIL}?token=${token}`);
        if (res.ok) {
          setStatus('success');
        } else {
          const data = await res.json();
          setStatus('error');
          setErrorMessage(data.message || 'Verification failed.');
        }
      } catch (error: any) {
        setStatus('error');
        setErrorMessage(error.message || 'An error occurred during verification.');
      }
    };

    verifyToken();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md p-8 space-y-8 bg-card rounded-xl shadow-2xl border border-border/50 text-center animate-in fade-in zoom-in duration-300">
        {status === 'loading' && (
          <div className="space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <h1 className="text-2xl font-semibold">Verifying your email...</h1>
            <p className="text-muted-foreground">Please wait while we confirm your email address.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            <h1 className="text-2xl font-semibold">Email Verified!</h1>
            <p className="text-muted-foreground">
              Your email has been successfully verified. You can now use all the features of Digital Asset Manager.
            </p>
            <Button onClick={() => setLocation('/auth')} className="w-full">
              Proceed to Login
            </Button>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4">
            <XCircle className="h-16 w-16 text-destructive mx-auto" />
            <h1 className="text-2xl font-semibold">Verification Failed</h1>
            <p className="text-muted-foreground">{errorMessage}</p>
            <Button onClick={() => setLocation('/auth')} variant="outline" className="w-full">
              Back to Login
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmailPage;
