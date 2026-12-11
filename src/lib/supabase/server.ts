import { createServerClient, type CookieOptions } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { getCookies, setCookie } from '@tanstack/react-start/server'
import { getServerEnv } from '@/lib/env'

export function getSupabaseServerClient(): SupabaseClient {
  const { supabaseUrl, supabaseAnonKey } = getServerEnv()
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Supabase server environment is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY.',
    )
  }

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        const cookieMap = getCookies()
        return Object.entries(cookieMap).map(([name, value]) => ({
          name,
          value: value ?? '',
        }))
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            setCookie(name, value, {
              httpOnly: options?.httpOnly ?? true,
              secure: options?.secure ?? process.env.NODE_ENV === 'production',
              sameSite: (options?.sameSite as 'lax' | 'strict' | 'none' | undefined) ?? 'lax',
              path: options?.path ?? '/',
              maxAge: options?.maxAge,
            })
          }
        } catch {
          // Safe no-op when headers are already flushed during streaming SSR
        }
      },
    },
  })
}
