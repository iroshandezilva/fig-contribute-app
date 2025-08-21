'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { getWindowOrigin } from '@/lib/utils';

interface AuthButtonProps {
  onAuthStart?: () => void;
}

export default function AuthButton({ onAuthStart }: AuthButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState('');

  useEffect(() => {
    // Only set the redirect URL on the client side
    const origin = getWindowOrigin();
    if (origin) {
      setRedirectUrl(`${origin}/auth/callback`);
    }
  }, []);

  const handleAuth = async () => {
    if (!redirectUrl) return; // Don't proceed if redirect URL isn't set yet

    setIsLoading(true);
    onAuthStart?.();

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'figma',
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        console.error('Auth error:', error);
        setIsLoading(false);
      }
      // The user will be redirected automatically
    } catch (error) {
      console.error('Failed to start authentication:', error);
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleAuth}
      disabled={isLoading}
      className="inline-flex items-center rounded-md border border-transparent bg-purple-600 px-6 py-3 text-base font-medium text-white transition-colors duration-200 hover:bg-purple-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isLoading ? (
        <>
          <svg
            className="mr-3 -ml-1 h-5 w-5 animate-spin text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          Connecting...
        </>
      ) : (
        <>
          <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
          Connect with Figma
        </>
      )}
    </button>
  );
}
