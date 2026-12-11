import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { requireAuthenticatedContext } from '@/features/auth/guards.server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { enforceRateLimit } from '@/lib/security/rate-limit'
import type { NotificationRecord } from '@/lib/types/database'
import { reportCreateSchema } from '@/lib/validation/schemas'

export const blockProfileFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        targetProfileId: z.string().uuid(),
        reason: z.string().trim().max(300).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const { error } = await supabase.from('blocks').upsert(
      {
        blocker_account_id: user.id,
        blocked_profile_id: data.targetProfileId,
        reason: data.reason ?? null,
      },
      { onConflict: 'blocker_account_id,blocked_profile_id' },
    )
    if (error) throw new Error(error.message)
    return { blocked: true }
  })

export const unblockProfileFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z.object({ targetProfileId: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const { error } = await supabase
      .from('blocks')
      .delete()
      .eq('blocker_account_id', user.id)
      .eq('blocked_profile_id', data.targetProfileId)
    if (error) throw new Error(error.message)
    return { unblocked: true }
  })

export const getMyBlocksFn = createServerFn({ method: 'GET' }).handler(async () => {
  const { user } = await requireAuthenticatedContext()
  const supabase = getSupabaseServerClient()
  const { data, error } = await supabase
    .from('blocks')
    .select('id, blocked_profile_id, reason, created_at')
    .eq('blocker_account_id', user.id)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data ?? []
})

export const createSafetyReportFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => reportCreateSchema.parse(input))
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    await enforceRateLimit({
      bucketKey: `report:${user.id}`,
      maxAttempts: 10,
      windowSeconds: 3600,
    })

    const supabase = getSupabaseServerClient()
    const { data: created, error } = await supabase
      .from('reports')
      .insert({
        reporter_account_id: user.id,
        target_profile_id: data.targetProfileId ?? null,
        target_proposal_id: data.targetProposalId ?? null,
        category: data.category,
        description: data.description,
      })
      .select('id, priority, status')
      .single()

    if (error) throw new Error(error.message)
    return created
  })

export const getMyNotificationsFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<NotificationRecord[]> => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('recipient_account_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30)

    if (error) throw new Error(error.message)
    return (data ?? []) as NotificationRecord[]
  },
)

export const markNotificationReadFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => z.object({ notificationId: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const { error } = await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('id', data.notificationId)
      .eq('recipient_account_id', user.id)
    if (error) throw new Error(error.message)
    return { read: true }
  })
