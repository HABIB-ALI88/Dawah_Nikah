import { z } from 'zod'

const publicEnvSchema = z.object({
  VITE_SUPABASE_URL: z.string().url().optional(),
  VITE_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  VITE_APP_URL: z.string().url().optional(),
  VITE_TURNSTILE_SITE_KEY: z.string().optional(),
})

const serverEnvSchema = z.object({
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_ANON_KEY: z.string().min(1).optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  DOCUMENT_HASH_PEPPER: z.string().min(16).optional(),
  CRON_SECRET: z.string().min(16).optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
  APP_URL: z.string().url().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
})

export function getPublicEnv() {
  const parsed = publicEnvSchema.safeParse({
    VITE_SUPABASE_URL:
      import.meta.env.VITE_SUPABASE_URL ??
      (typeof process !== 'undefined' ? process.env.SUPABASE_URL : undefined),
    VITE_SUPABASE_ANON_KEY:
      import.meta.env.VITE_SUPABASE_ANON_KEY ??
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
      (typeof process !== 'undefined'
        ? (process.env.SUPABASE_ANON_KEY ?? process.env.SUPABASE_PUBLISHABLE_KEY)
        : undefined),
    VITE_APP_URL:
      import.meta.env.VITE_APP_URL ??
      (typeof process !== 'undefined' ? process.env.APP_URL : undefined),
    VITE_TURNSTILE_SITE_KEY: import.meta.env.VITE_TURNSTILE_SITE_KEY,
  })

  if (!parsed.success) {
    throw new Error(`Invalid public environment configuration: ${parsed.error.message}`)
  }

  return {
    supabaseUrl: parsed.data.VITE_SUPABASE_URL ?? '',
    supabaseAnonKey: parsed.data.VITE_SUPABASE_ANON_KEY ?? '',
    appUrl: parsed.data.VITE_APP_URL ?? 'http://localhost:3000',
    turnstileSiteKey: parsed.data.VITE_TURNSTILE_SITE_KEY ?? '',
    isConfigured: Boolean(parsed.data.VITE_SUPABASE_URL && parsed.data.VITE_SUPABASE_ANON_KEY),
  }
}

export function getServerEnv() {
  if (typeof window !== 'undefined') {
    throw new Error('SECURITY VIOLATION: getServerEnv() called in browser context')
  }

  const parsed = serverEnvSchema.safeParse(process.env)
  if (!parsed.success) {
    throw new Error(`Invalid server environment configuration: ${parsed.error.message}`)
  }

  const supabaseUrl = parsed.data.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? ''
  const supabaseAnonKey =
    parsed.data.SUPABASE_ANON_KEY ??
    process.env.SUPABASE_PUBLISHABLE_KEY ??
    process.env.VITE_SUPABASE_ANON_KEY ??
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    ''

  return {
    supabaseUrl,
    supabaseAnonKey,
    serviceRoleKey: parsed.data.SUPABASE_SERVICE_ROLE_KEY ?? '',
    documentHashPepper: parsed.data.DOCUMENT_HASH_PEPPER ?? '',
    cronSecret: parsed.data.CRON_SECRET ?? '',
    turnstileSecretKey: parsed.data.TURNSTILE_SECRET_KEY ?? '',
    appUrl: parsed.data.APP_URL ?? process.env.VITE_APP_URL ?? 'http://localhost:3000',
    resendApiKey: parsed.data.RESEND_API_KEY ?? '',
    emailFrom: parsed.data.EMAIL_FROM ?? 'Dawah Nikah <noreply@dawahnikah.org>',
    hasAdminKey: Boolean(supabaseUrl && parsed.data.SUPABASE_SERVICE_ROLE_KEY),
  }
}
