'use client';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const supabaseBrowser = createClient(supabaseUrl, supabaseAnonKey);

export async function ensureAnonymousUser() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase public env is missing');
  }
  const { data } = await supabaseBrowser.auth.getSession();
  if (data.session?.user) return data.session.user;
  const { data: signUp, error } = await supabaseBrowser.auth.signInAnonymously();
  if (error) throw error;
  return signUp.user!;
}