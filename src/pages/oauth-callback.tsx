import React, { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

const OAuthCallbackPage: React.FC = () => {
  const [_, navigate] = useLocation(); // 'location' is not needed directly, using '_' for destructuring
  const { toast } = useToast();

  useEffect(() => {
    // Correctly parse query parameters from window.location.search
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state'); // In a real app, validate this against a stored value

    if (code) {
      // --- Simulation of Token Exchange ---
      // In a real application, you would make a POST request to your Digital Asset Manager backend's
      // /api/oauth/token endpoint here to exchange the code for access/refresh tokens.
      // Example (using a hypothetical client-side fetch, assuming client_id/secret are NOT exposed):
      /*
      fetch('http://localhost:3001/api/oauth/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          grant_type: 'authorization_code',
          client_id: 'canva_app_client', // The client ID registered in Digital Asset Manager
          client_secret: 'super_secret_canva_key', // The client secret registered in Digital Asset Manager (WARNING: DO NOT EXPOSE IN CLIENT-SIDE CODE)
          code: code,
          redirect_uri: 'http://localhost:3002/oauth/callback',
        }),
      })
      .then(response => response.json())
      .then(data => {
        if (data.access_token) {
          console.log('Tokens received:', data);
          // Store tokens securely (e.g., in localStorage or a state management system)
          // Then redirect to integrations page
          toast({
            title: 'Canva Connected!',
            description: 'Your Canva account has been successfully linked to Digital Asset Manager.',
          });
          navigate('/settings/integrations');
        } else {
          console.error('Failed to exchange code for tokens:', data);
          toast({
            title: 'Connection Failed',
            description: data.error_description || 'Could not link your Canva account.',
            variant: 'destructive',
          });
          navigate('/settings/integrations'); // Or an error page
        }
      })
      .catch(error => {
        console.error('Error during token exchange:', error);
        toast({
          title: 'Connection Error',
          description: 'An unexpected error occurred during Canva connection.',
          variant: 'destructive',
        });
        navigate('/settings/integrations'); // Or an error page
      });
      */
      // --- End Simulation ---

      // For this manual test, we'll just log and redirect after a short delay
      toast({
        title: 'Authorization Code Received',
        description: 'Simulating token exchange. Redirecting to integrations page...',
      });
      setTimeout(() => {
        navigate('/settings/integrations');
      }, 2000);

    } else {
      console.error('No authorization code found in URL.');
      toast({
        title: 'Authorization Failed',
        description: 'No authorization code received from Digital Asset Manager.',
        variant: 'destructive',
      });
      navigate('/settings/integrations'); // Redirect to integrations page or an error page
    }
  }, [location, toast]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center p-6 bg-card rounded-lg shadow-lg">
        <h2 className="text-2xl font-semibold mb-3">Connecting to Digital Asset Manager...</h2>
        <p className="text-muted-foreground">Please wait while we establish the connection.</p>
      </div>
    </div>
  );
};

export default OAuthCallbackPage;