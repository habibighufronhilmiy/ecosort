'use client';

import { z } from 'zod';

export const ApiErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

export class ClientApiError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = 'ClientApiError';
    this.code = code;
    this.status = status;
  }
}

/** Retrieve Supabase anonymous session access token when public env config is present. */
export async function getOptionalAccessToken(): Promise<string | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) return null;

  try {
    const { supabaseBrowser, ensureAnonymousUser } = await import('@/lib/supabase/client');
    await ensureAnonymousUser();
    const { data } = await supabaseBrowser.auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}

/** Parse standard backend `{ error: { code, message } }` payloads safely. */
export async function parseClientApiError(
  response: Response,
  fallbackMessage: string
): Promise<ClientApiError> {
  try {
    const json: unknown = await response.json();
    const parsed = ApiErrorEnvelopeSchema.safeParse(json);
    if (parsed.success) {
      return new ClientApiError(
        parsed.data.error.code,
        parsed.data.error.message,
        response.status
      );
    }
  } catch {
    // Ignore non-JSON error payloads and fall back to default message.
  }
  return new ClientApiError('INTERNAL', fallbackMessage, response.status);
}
