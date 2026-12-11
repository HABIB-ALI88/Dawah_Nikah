import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { requireAuthenticatedContext } from '@/features/auth/guards.server'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { sendTransactionalEmail } from '@/lib/security/email'
import { getServerEnv } from '@/lib/env'
import type { GuardianLinkRecord, ProfileRecord } from '@/lib/types/database'
import { guardianInviteSchema } from '@/lib/validation/schemas'

export const getGuardianWorkspaceFn = createServerFn({ method: 'GET' }).handler(async () => {
  const { user, account } = await requireAuthenticatedContext()
  const supabase = getSupabaseServerClient()

  // Links where current user is guardian OR invited by email
  const { data: incomingInvites } = await supabase
    .from('guardian_links')
    .select('*')
    .or(`guardian_account_id.eq.${user.id},guardian_email.ilike.${account.email}`)
    .order('created_at', { ascending: false })

  // Own profile's guardian links (if candidate)
  const { data: ownProfile } = await supabase
    .from('profiles')
    .select('id, biodata_code, requires_guardian_approval')
    .eq('owner_account_id', user.id)
    .maybeSingle<{ id: string; biodata_code: string; requires_guardian_approval: boolean }>()

  const { data: profileGuardians } = ownProfile
    ? await supabase
        .from('guardian_links')
        .select('*')
        .eq('profile_id', ownProfile.id)
        .order('created_at', { ascending: false })
    : { data: [] }

  // Linked ward profiles
  const activeProfileIds = (incomingInvites ?? [])
    .filter((l) => l.status === 'active')
    .map((l) => l.profile_id as string)

  const { data: wardProfiles } =
    activeProfileIds.length > 0
      ? await supabase.from('profiles').select('*').in('id', activeProfileIds)
      : { data: [] }

  // Also include profiles where user is primary_guardian_account_id
  const { data: primaryWards } = await supabase
    .from('profiles')
    .select('*')
    .eq('primary_guardian_account_id', user.id)

  const combinedWardsMap = new Map<string, ProfileRecord>()
  for (const w of (wardProfiles ?? []) as ProfileRecord[]) combinedWardsMap.set(w.id, w)
  for (const w of (primaryWards ?? []) as ProfileRecord[]) combinedWardsMap.set(w.id, w)

  return {
    ownProfile: ownProfile ?? null,
    profileGuardians: (profileGuardians ?? []) as GuardianLinkRecord[],
    incomingInvites: (incomingInvites ?? []) as GuardianLinkRecord[],
    wards: Array.from(combinedWardsMap.values()),
  }
})

export const inviteGuardianFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => guardianInviteSchema.parse(input))
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const admin = getSupabaseAdminClient()

    const { data: existingGuardian } = await admin
      .from('accounts')
      .select('id')
      .ilike('email', data.guardianEmail)
      .maybeSingle<{ id: string }>()

    const { data: inserted, error } = await supabase
      .from('guardian_links')
      .insert({
        profile_id: data.profileId,
        guardian_account_id: existingGuardian?.id ?? null,
        guardian_email: data.guardianEmail.toLowerCase(),
        relationship: data.relationship,
        can_edit_profile: data.canEditProfile,
        can_approve_proposals: data.canApproveProposals,
        can_view_unlocked_contacts: data.canViewUnlockedContacts,
        invited_by_account_id: user.id,
        status: 'pending_acceptance',
      })
      .select('*')
      .single<GuardianLinkRecord>()

    if (error) throw new Error(error.message)

    if (existingGuardian?.id) {
      await admin.from('notifications').insert({
        recipient_account_id: existingGuardian.id,
        type: 'guardian_invite',
        title_en: 'Guardian (Wali) Invitation',
        title_bn: 'অভিভাবক (ওয়ালি) আমন্ত্রণ',
        body_en: 'You have been invited to act as a guardian for a Dawah Nikah biodata.',
        body_bn: 'আপনাকে একটি দাওয়াহ নিকাহ বায়োডাটার অভিভাবক হওয়ার জন্য আমন্ত্রণ জানানো হয়েছে।',
        action_url: '/guardian',
      })
    }

    const { appUrl } = getServerEnv()
    await sendTransactionalEmail({
      to: data.guardianEmail,
      subject: 'Dawah Nikah — Guardian (Wali) Participation Invitation',
      html: `<p>Assalamu Alaikum,</p><p>You have been invited to participate as a Guardian (Wali) on <strong>Dawah Nikah</strong>.</p><p><a href="${appUrl}/guardian">Open Guardian Portal</a></p>`,
    })

    return inserted
  })

export const respondGuardianInviteFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        linkId: z.string().uuid(),
        decision: z.enum(['accept', 'revoke']),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()

    const updates =
      data.decision === 'accept'
        ? {
            guardian_account_id: user.id,
            status: 'active',
            accepted_at: new Date().toISOString(),
          }
        : {
            status: 'revoked',
            revoked_at: new Date().toISOString(),
          }

    const { error } = await supabase
      .from('guardian_links')
      .update(updates)
      .eq('id', data.linkId)

    if (error) throw new Error(error.message)
    return { status: updates.status }
  })

export const updateGuardianApprovalPreferenceFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        profileId: z.string().uuid(),
        requiresGuardianApproval: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const { error } = await supabase
      .from('profiles')
      .update({ requires_guardian_approval: data.requiresGuardianApproval })
      .eq('id', data.profileId)
    if (error) throw new Error(error.message)
    return { success: true }
  })
