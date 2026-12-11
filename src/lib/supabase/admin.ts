import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getServerEnv } from '@/lib/env'

let adminClient: SupabaseClient | null = null

/**
 * Privileged Supabase service-role client.
 * MUST ONLY be imported inside server functions / API routes, and only for
 * explicitly authorized & audited operations (e.g. KYC purge, signed photo broker,
 * rate-limit writes, moderation audit logging).
 */
export function getSupabaseAdminClient(): SupabaseClient {
  if (typeof window !== 'undefined') {
    throw new Error('SECURITY VIOLATION: Service role client cannot be accessed in browser')
  }

  if (adminClient) return adminClient

  const { supabaseUrl, serviceRoleKey } = getServerEnv()
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in server environment.',
    )
  }

  adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  return adminClient
}
