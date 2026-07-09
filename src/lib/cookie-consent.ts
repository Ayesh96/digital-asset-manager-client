export type ConsentPreferences = {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
};

const CONSENT_COOKIE_NAME = 'cookie_consent';

export const getConsent = (): ConsentPreferences | null => {
  if (typeof window === 'undefined') return null;
  const cookies = document.cookie.split(';');
  const consentCookie = cookies.find(c => c.trim().startsWith(`${CONSENT_COOKIE_NAME}=`));
  
  if (!consentCookie) return null;
  
  try {
    const value = decodeURIComponent(consentCookie.split('=')[1]);
    return JSON.parse(value);
  } catch (e) {
    console.error('Error parsing consent cookie', e);
    return null;
  }
};

export const setConsent = (preferences: Omit<ConsentPreferences, 'timestamp'>) => {
  const fullPreferences: ConsentPreferences = {
    ...preferences,
    timestamp: new Date().toISOString()
  };
  
  const value = encodeURIComponent(JSON.stringify(fullPreferences));
  const expires = new Date();
  expires.setFullYear(expires.getFullYear() + 1); // 1 year
  
  document.cookie = `${CONSENT_COOKIE_NAME}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
  
  // Trigger a custom event so components can react
  window.dispatchEvent(new CustomEvent('cookieConsentChange', { detail: fullPreferences }));
};

export const hasAnalyticsConsent = (): boolean => {
  const consent = getConsent();
  return consent ? consent.analytics : false;
};
