import { ZodError } from 'zod'

interface ZodIssueLike {
  message?: string
  path?: Array<string | number>
}

/**
 * Converts ZodError, serialized Zod JSON strings, or Supabase Auth errors
 * into clean, user-friendly messages without exposing raw JSON.
 */
export function formatUserError(err: unknown, fallback = 'অনুরোধটি সম্পন্ন করা যায়নি।'): string {
  if (err instanceof ZodError) {
    return err.issues.map((i) => i.message).join(' • ') || fallback
  }

  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : ''
  if (!raw) return fallback

  const trimmed = raw.trim()
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const parsed = JSON.parse(trimmed) as ZodIssueLike[]
      if (Array.isArray(parsed) && parsed.length > 0) {
        const msgs = parsed
          .map((item) => item?.message)
          .filter((m): m is string => Boolean(m && typeof m === 'string'))
        if (msgs.length > 0) {
          return msgs.join(' • ')
        }
      }
    } catch {
      // Not valid JSON; continue
    }
  }

  if (/user already registered/i.test(raw)) {
    return 'এই ইমেইলটি ইতিমধ্যেই নিবন্ধিত। অনুগ্রহ করে লগইন করুন।'
  }
  if (/invalid login credentials/i.test(raw)) {
    return 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।'
  }
  if (/email not confirmed/i.test(raw)) {
    return 'আপনার ইমেইল এখনো যাচাই করা হয়নি। অনুগ্রহ করে ইনবক্স চেক করুন।'
  }
  if (/rate limit/i.test(raw) || /too many requests/i.test(raw)) {
    return 'অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে সীমাবদ্ধ করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।'
  }

  return raw
}
