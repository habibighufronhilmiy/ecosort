import { z } from 'zod';

const EnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().default('http://localhost:3000'),
  NEXT_PUBLIC_SUPABASE_URL: z.string().default(''),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().default(''),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL_PRIMARY: z.string().default('gemini-3.5-flash-lite'),
  GEMINI_MODEL_FALLBACK: z.string().default('gemini-3.5-flash'),
  ADMIN_TOKEN: z.string().optional().default(''),
  IP_SALT: z.string().optional().default('ecosort'),
});

export const env = EnvSchema.parse(process.env);