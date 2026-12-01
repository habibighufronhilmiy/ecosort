'use client';

import { useEffect } from 'react';

/** Silently initializes an anonymous Supabase session when public env config exists. */
export function AnonAuthBootstrap() {
  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) return;

    let cancelled = false;
    import('@/lib/supabase/client')
      .then(({ ensureAnonymousUser }) => ensureAnonymousUser())
      .catch((error) => {
        if (!cancelled) {
          console.warn('Anonymous auth initialization skipped:', error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
