import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { requireAuthenticatedContext } from './guards.server'
import { getPublicEnv, getServerEnv } from '@/lib/env'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import { enforceRateLimit, verifyTurnstileToken } from '@/lib/security/rate-limit'
import { formatUserError } from '@/lib/validation/errors'
import { loginSchema, registerSchema } from '@/lib/validation/schemas'
import type { AccountRecord, ProfileRecord } from '@/lib/types/database'

export interface AuthContextPayload {
  configured: boolean
  user: { id: string; email: string } | null
  account: AccountRecord | null
  ownProfile: Pick<
    ProfileRecord,
    'id' | 'biodata_code' | 'gender' | 'visibility_status' | 'verification_tier' | 'completion_percentage'
  > | null
  unreadNotifications: number
}

export const getAuthContextFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AuthContextPayload> => {
    const publicEnv = getPublicEnv()
    if (!publicEnv.isConfigured) {
      return {
        configured: false,
        user: null,
        account: null,
        ownProfile: null,
        unreadNotifications: 0,
      }
    }

    try {
      const supabase = getSupabaseServerClient()
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser()

      if (error || !user) {
        return {
          configured: true,
          user: null,
          account: null,
          ownProfile: null,
          unreadNotifications: 0,
        }
      }

      const [{ data: account }, { data: ownProfile }, { count: unreadCount }] = await Promise.all([
        supabase.from('accounts').select('*').eq('id', user.id).maybeSingle<AccountRecord>(),
        supabase
          .from('profiles')
          .select('id, biodata_code, gender, visibility_status, verification_tier, completion_percentage')
          .eq('owner_account_id', user.id)
          .maybeSingle<
            Pick<
              ProfileRecord,
              | 'id'
              | 'biodata_code'
              | 'gender'
              | 'visibility_status'
              | 'verification_tier'
              | 'completion_percentage'
            >
          >(),
        supabase
          .from('notifications')
          .select('*', { count: 'exact', head: true })
          .eq('recipient_account_id', user.id)
          .is('read_at', null),
      ])

      return {
        configured: true,
        user: { id: user.id, email: user.email ?? '' },
        account: account ?? null,
        ownProfile: ownProfile ?? null,
        unreadNotifications: unreadCount ?? 0,
      }
    } catch {
      return {
        configured: true,
        user: null,
        account: null,
        ownProfile: null,
        unreadNotifications: 0,
      }
    }
  },
)

export const registerUserFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => {
    const parsed = registerSchema.safeParse(input)
    if (!parsed.success) {
      throw new Error(formatUserError(parsed.error))
    }
    return parsed.data
  })
  .handler(async ({ data }) => {
    await enforceRateLimit({
      bucketKey: `register:${data.email.toLowerCase()}`,
      maxAttempts: 5,
      windowSeconds: 900,
    })

    const turnstileOk = await verifyTurnstileToken(data.turnstileToken)
    if (!turnstileOk) {
      throw new Error('Bot verification failed. Please try again.')
    }

    const supabase = getSupabaseServerClient()
    const { appUrl } = getServerEnv()

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${appUrl}/auth/callback`,
        data: {
          intended_role: data.intendedRole,
          is_muslim_attested: data.isMuslimAttested,
          is_bangladesh_eligible: data.isBangladeshEligible,
          preferred_language: data.preferredLanguage,
        },
      },
    })

    if (error) {
      throw new Error(formatUserError(error.message))
    }

    return {
      userId: authData.user?.id ?? null,
      needsEmailConfirmation: !authData.session,
    }
  })

export const loginUserFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => loginSchema.parse(input))
  .handler(async ({ data }) => {
    await enforceRateLimit({
      bucketKey: `login:${data.email.toLowerCase()}`,
      maxAttempts: 10,
      windowSeconds: 600,
    })

    const turnstileOk = await verifyTurnstileToken(data.turnstileToken)
    if (!turnstileOk) {
      throw new Error('Security check failed. Please refresh and try again.')
    }

    const supabase = getSupabaseServerClient()
    const { data: sessionData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error || !sessionData.user) {
      throw new Error(error?.message ?? 'Invalid email or password')
    }

    const { data: account } = await supabase
      .from('accounts')
      .select('role, account_status')
      .eq('id', sessionData.user.id)
      .maybeSingle<{ role: string; account_status: string }>()

    if (account?.account_status === 'banned' || account?.account_status === 'suspended') {
      await supabase.auth.signOut()
      throw new Error('This account has been suspended. Contact moderation support if needed.')
    }

    return {
      role: account?.role ?? 'candidate',
      accountStatus: account?.account_status ?? 'onboarding',
    }
  })

export const logoutUserFn = createServerFn({ method: 'POST' }).handler(async () => {
  const supabase = getSupabaseServerClient()
  await supabase.auth.signOut()
  return { success: true }
})

export const requestPasswordResetFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => z.object({ email: z.string().trim().email() }).parse(input))
  .handler(async ({ data }) => {
    await enforceRateLimit({
      bucketKey: `pwdreset:${data.email.toLowerCase()}`,
      maxAttempts: 4,
      windowSeconds: 900,
    })

    const supabase = getSupabaseServerClient()
    const { appUrl } = getServerEnv()
    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${appUrl}/auth/reset-password`,
    })
    if (error) throw new Error(error.message)
    return { sent: true }
  })

export const updatePasswordFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        password: z
          .string()
          .min(10, 'Password must be at least 10 characters')
          .regex(/[A-Z]/, 'Include an uppercase letter')
          .regex(/[a-z]/, 'Include a lowercase letter')
          .regex(/[0-9]/, 'Include a number'),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const supabase = getSupabaseServerClient()
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr || !user) throw new Error('Valid recovery session required')

    const { error } = await supabase.auth.updateUser({ password: data.password })
    if (error) throw new Error(error.message)
    return { updated: true }
  })

export const updateAccountPreferencesFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z.object({ preferredLanguage: z.enum(['en', 'bn']) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const { error } = await supabase
      .from('accounts')
      .update({ preferred_language: data.preferredLanguage })
      .eq('id', user.id)
    if (error) throw new Error(error.message)
    return { success: true }
  })

export const requestAccountDeletionFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z.object({ reason: z.string().trim().min(5).max(500) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const admin = getSupabaseAdminClient()

    // Pause any published profile immediately and mark deletion requested
    await admin
      .from('profiles')
      .update({ visibility_status: 'paused' })
      .eq('owner_account_id', user.id)

    const { error } = await admin
      .from('accounts')
      .update({
        account_status: 'deletion_requested',
        deletion_requested_at: new Date().toISOString(),
        deletion_reason: data.reason,
      })
      .eq('id', user.id)

    if (error) throw new Error(error.message)
    return { requested: true }
  })
