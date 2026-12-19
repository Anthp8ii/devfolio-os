export interface CookiePreferences {
  essential: boolean; // always true
  analytics: boolean;
  telemetry: boolean;
  personalization: boolean;
  aiCache: boolean;
  timestamp: number;
}

export const DEFAULT_COOKIE_PREFERENCES: CookiePreferences = {
  essential: true,
  analytics: true,
  telemetry: true,
  personalization: true,
  aiCache: true,
  timestamp: Date.now(),
};

export const COOKIE_CONSENT_KEY = 'jincx_cookie_consent_v2';
export const COOKIE_PREFS_KEY = 'jincx_cookie_preferences_v2';

export const getStoredCookiePreferences = (): CookiePreferences | null => {
  try {
    const raw = localStorage.getItem(COOKIE_PREFS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_COOKIE_PREFERENCES,
      ...parsed,
      essential: true,
    };
  } catch (e) {
    return null;
  }
};

export const saveStoredCookiePreferences = (prefs: CookiePreferences): void => {
  try {
    const payload = { ...prefs, essential: true, timestamp: Date.now() };
    localStorage.setItem(COOKIE_PREFS_KEY, JSON.stringify(payload));
    localStorage.setItem(COOKIE_CONSENT_KEY, 'configured');
    window.dispatchEvent(new CustomEvent('jincx_cookie_updated', { detail: payload }));
  } catch (e) {
    console.error('Failed to save cookie preferences', e);
  }
};
