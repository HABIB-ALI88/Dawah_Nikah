import crypto from 'node:crypto'
import { getServerEnv } from '@/lib/env'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'

export class RateLimitExceededError extends Error {
  constructor(message = 'Too many requests. Please wait before trying again.') {
    super(message)
    this.name = 'RateLimitExceededError'
  }
}

/**
 * Hashes sensitive identifiers (e.g. NID / Birth Certificate / Passport numbers)
 * using HMAC-SHA256 with a server-only pepper so duplicates can be detected
 * without storing raw government ID numbers in the database.
 */
export function hashDocumentIdentifier(rawIdentifier: string): string {
  const { documentHashPepper } = getServerEnv()
  if (!documentHashPepper) {
    throw new Error('DOCUMENT_HASH_PEPPER must be configured on the server')
  }
  const normalized = rawIdentifier.replace(/[\s-]/g, '').toUpperCase()
  return crypto.createHmac('sha256', documentHashPepper).update(normalized).digest('hex')
}

/**
 * Database-backed sliding-window rate limiter.
 * Falls back cleanly in local environments without service-role key,
 * while strictly enforcing limits whenever Supabase admin key is present.
 */
export async function enforceRateLimit(options: {
  bucketKey: string
  maxAttempts: number
  windowSeconds: number
}): Promise<void> {
  const env = getServerEnv()
  if (!env.hasAdminKey) {
    return
  }

  const admin = getSupabaseAdminClient()
  const windowStart = new Date(Date.now() - options.windowSeconds * 1000).toISOString()

  const { count, error } = await admin
    .from('rate_limit_events')
    .select('*', { count: 'exact', head: true })
    .eq('bucket_key', options.bucketKey)
    .gte('created_at', windowStart)

  if (error) {
    // Do not crash normal flows if rate_limit table is temporarily unreachable,
    // but log clearly for observability.
    console.error('[rate-limit] query error:', error.message)
    return
  }

  if ((count ?? 0) >= options.maxAttempts) {
    throw new RateLimitExceededError()
  }

  await admin.from('rate_limit_events').insert({ bucket_key: options.bucketKey })
}

export async function verifyTurnstileToken(token?: string, remoteIp?: string): Promise<boolean> {
  const { turnstileSecretKey } = getServerEnv()
  if (!turnstileSecretKey) {
    // Turnstile not configured in local/staging environment
    return true
  }
  if (!token) return false

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: turnstileSecretKey,
        response: token,
        ...(remoteIp ? { remoteip: remoteIp } : {}),
      }),
    })
    const data = (await res.json()) as { success?: boolean }
    return Boolean(data.success)
  } catch {
    return false
  }
}
