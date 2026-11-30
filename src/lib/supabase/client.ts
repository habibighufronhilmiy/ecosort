'use client';
import { createClient } from '@supabase/supabase-js';
import { env } from '../env';

export const supabaseBrowser = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function ensureAnonymousUser() {
  const { data } = await supabaseBrowser.auth.getSession();
  if (data.session?.user) return data.session.user;
  const { data: signUp, error } = await supabaseBrowser.auth.signInAnonymously();
  if (error) throw error;
  return signUp.user!;
}