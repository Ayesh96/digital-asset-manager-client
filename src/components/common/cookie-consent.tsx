import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { getConsent, setConsent, type ConsentPreferences } from '@/lib/cookie-consent';
import { ShieldCheck, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CookieConsent() {
  const [show, setShow] = useState(false);
  const [preferences, setPreferences] = useState<ConsentPreferences | null>(null);

  useEffect(() => {
    const consent = getConsent();
    if (!consent) {
      setShow(true);
    } else {
      setPreferences(consent);
    }
  }, []);

  const handleAcceptAll = () => {
    const newPrefs = {
      essential: true,
      analytics: true,
      marketing: true,
    };
    setConsent(newPrefs);
    setShow(false);
    window.location.reload(); // Reload to initialize analytics
  };

  const handleDeclineAll = () => {
    const newPrefs = {
      essential: true,
      analytics: false,
      marketing: false,
    };
    setConsent(newPrefs);
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-6 left-6 right-6 md:left-auto md:max-w-sm z-[100] animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="bg-background/95 backdrop-blur-md border border-border shadow-2xl rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex items-start gap-4">
          <div className="bg-primary/10 p-2.5 rounded-xl">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2">
              Cookie Consent
              <Info className="w-4 h-4 text-muted-foreground cursor-help" />
            </h3>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              We use cookies to improve your experience, analyze traffic, and for marketing. 
              By clicking "Accept All", you consent to all cookies.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-2">
          <Button onClick={handleAcceptAll} className="w-full font-semibold">
            Accept All
          </Button>
          <div className="flex gap-2">
            <Button onClick={handleDeclineAll} variant="outline" className="flex-1">
              Decline Optional
            </Button>
            <Button variant="ghost" className="text-xs text-muted-foreground" asChild>
              <a href="http://localhost:5174/privacy-policy" target="_blank" rel="noopener noreferrer">
                Privacy Policy
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
