import { z } from 'zod';

const EnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().default('http://localhost:3000'),
  NEXT_PUBLIC_SUPABASE_URL: z.string().default(''),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().default(''),
  GEMINI_API_KEY: z.string().optional().default(''),
  GROQ_API_KEY: z.string().optional().default(''),
  ALT_AI_BASE_URL: z.string().optional().default(''),
  ALT_AI_API_KEY: z.string().optional().default(''),
  ALT_AI_MODEL: z.string().optional().default(''),
  IP_SALT: z.string().optional().default('ecosort'),
});

export const env = EnvSchema.parse(process.env);