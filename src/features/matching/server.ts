import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { requireAuthenticatedContext } from '@/features/auth/guards.server'
import { getPublicEnv, getServerEnv } from '@/lib/env'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { createShortLivedSignedUrl } from '@/lib/security/image-processor'
import { enforceRateLimit } from '@/lib/security/rate-limit'
import type { PublicSafeProfilePreview } from '@/lib/types/database'
import { computeAgeDhaka, proposalCreateSchema, searchFiltersSchema } from '@/lib/validation/schemas'

interface JoinedProfileRow {
  id: string
  biodata_code: string
  owner_account_id: string | null
  primary_guardian_account_id: string | null
  gender: 'groom' | 'bride'
  date_of_birth: string
  marital_status: 'never_married' | 'divorced' | 'widowed'
  height_cm: number | null
  education_level: PublicSafeProfilePreview['education_level']
  occupation_category: string
  verification_tier: PublicSafeProfilePreview['verification_tier']
  requires_guardian_approval: boolean
  religious_practice: { prayerConsistency?: string } | null
  current_location: {
    division_en: string
    division_bn: string
    district_en: string
    district_bn: string
  } | null
}

function mapRowToSafePreview(row: JoinedProfileRow, hasPhoto: boolean): PublicSafeProfilePreview {
  return {
    id: row.id,
    biodata_code: row.biodata_code,
    gender: row.gender,
    age: computeAgeDhaka(row.date_of_birth),
    marital_status: row.marital_status,
    height_cm: row.height_cm,
    education_level: row.education_level,
    occupation_category: row.occupation_category,
    division_en: row.current_location?.division_en ?? 'Bangladesh',
    division_bn: row.current_location?.division_bn ?? 'বাংলাদেশ',
    district_en: row.current_location?.district_en ?? 'District',
    district_bn: row.current_location?.district_bn ?? 'জেলা',
    verification_tier: row.verification_tier,
    requires_guardian_approval: row.requires_guardian_approval,
    prayer_consistency: row.religious_practice?.prayerConsistency ?? 'five_daily',
    has_photo: hasPhoto,
  }
}

/**
 * Public-safe preview search for Find Bride / Find Groom pages.
 * Returns strictly anonymized, non-identifying metadata only — zero names,
 * zero photos, zero contact details, and zero free-text fields.
 */
export const searchPublicSafePreviewsFn = createServerFn({ method: 'GET' })
  .validator((input: unknown) => searchFiltersSchema.parse(input ?? {}))
  .handler(async ({ data }) => {
    const publicEnv = getPublicEnv()
    const serverEnv = getServerEnv()
    if (!publicEnv.isConfigured || !serverEnv.hasAdminKey) {
      return {
        items: [] as PublicSafeProfilePreview[],
        total: 0,
        page: data.page,
        pageSize: data.pageSize,
        configured: publicEnv.isConfigured,
      }
    }

    await enforceRateLimit({
      bucketKey: `public_preview:${data.gender ?? 'all'}`,
      maxAttempts: 120,
      windowSeconds: 60,
    })

    const admin = getSupabaseAdminClient()
    let query = admin
      .from('profiles')
      .select(
        `
        id,
        biodata_code,
        gender,
        date_of_birth,
        marital_status,
        height_cm,
        education_level,
        occupation_category,
        verification_tier,
        requires_guardian_approval,
        religious_practice,
        current_location:bd_locations!profiles_current_location_id_fkey(division_en, division_bn, district_en, district_bn)
      `,
        { count: 'exact' },
      )
      .eq('visibility_status', 'published')

    if (data.gender) query = query.eq('gender', data.gender)
    if (data.maritalStatus) query = query.eq('marital_status', data.maritalStatus)
    if (data.educationLevel) query = query.eq('education_level', data.educationLevel)
    if (data.occupationCategory) {
      query = query.ilike('occupation_category', `%${data.occupationCategory}%`)
    }

    const now = new Date()
    if (data.minAge) {
      const maxDob = new Date(now.getFullYear() - data.minAge, now.getMonth(), now.getDate())
        .toISOString()
        .slice(0, 10)
      query = query.lte('date_of_birth', maxDob)
    }
    if (data.maxAge) {
      const minDob = new Date(now.getFullYear() - data.maxAge - 1, now.getMonth(), now.getDate())
        .toISOString()
        .slice(0, 10)
      query = query.gte('date_of_birth', minDob)
    }

    const from = (data.page - 1) * data.pageSize
    const to = from + data.pageSize - 1
    const { data: rows, count, error } = await query
      .order('published_at', { ascending: false })
      .range(from, to)

    if (error) throw new Error(error.message)

    const typedRows = (rows ?? []) as unknown as JoinedProfileRow[]
    const filteredByLocation = typedRows.filter((r) => {
      if (data.division && r.current_location?.division_en !== data.division) return false
      if (data.district && r.current_location?.district_en !== data.district) return false
      if (
        data.prayerConsistency &&
        r.religious_practice?.prayerConsistency !== data.prayerConsistency
      ) {
        return false
      }
      return true
    })

    return {
      items: filteredByLocation.map((r) => mapRowToSafePreview(r, false)),
      total: count ?? filteredByLocation.length,
      page: data.page,
      pageSize: data.pageSize,
      configured: true,
    }
  })

export const searchVerifiedProfilesFn = createServerFn({ method: 'GET' })
  .validator((input: unknown) => searchFiltersSchema.parse(input ?? {}))
  .handler(async ({ data }) => {
    const { user, account } = await requireAuthenticatedContext()
    if (account.account_status !== 'active') {
      throw new Error('Complete email & identity verification to browse verified biodatas')
    }

    const supabase = getSupabaseServerClient()

    const { data: myProfile } = await supabase
      .from('profiles')
      .select('id, gender')
      .eq('owner_account_id', user.id)
      .maybeSingle<{ id: string; gender: 'groom' | 'bride' }>()

    // Candidates default strictly to opposite gender
    const effectiveGender =
      myProfile && account.role === 'candidate'
        ? myProfile.gender === 'groom'
          ? 'bride'
          : 'groom'
        : data.gender

    let query = supabase
      .from('profiles')
      .select(
        `
        id,
        biodata_code,
        owner_account_id,
        primary_guardian_account_id,
        gender,
        date_of_birth,
        marital_status,
        height_cm,
        education_level,
        occupation_category,
        verification_tier,
        requires_guardian_approval,
        religious_practice,
        current_location:bd_locations!profiles_current_location_id_fkey(division_en, division_bn, district_en, district_bn)
      `,
        { count: 'exact' },
      )
      .eq('visibility_status', 'published')

    if (effectiveGender) query = query.eq('gender', effectiveGender)
    if (data.maritalStatus) query = query.eq('marital_status', data.maritalStatus)
    if (data.educationLevel) query = query.eq('education_level', data.educationLevel)
    if (data.occupationCategory) {
      query = query.ilike('occupation_category', `%${data.occupationCategory}%`)
    }

    const from = (data.page - 1) * data.pageSize
    const to = from + data.pageSize - 1
    const { data: rows, count, error } = await query
      .order('published_at', { ascending: false })
      .range(from, to)

    if (error) throw new Error(error.message)

    const typedRows = (rows ?? []) as unknown as JoinedProfileRow[]
    const filtered = typedRows.filter((r) => {
      if (r.owner_account_id === user.id) return false
      const age = computeAgeDhaka(r.date_of_birth)
      if (data.minAge && age < data.minAge) return false
      if (data.maxAge && age > data.maxAge) return false
      if (data.division && r.current_location?.division_en !== data.division) return false
      if (data.district && r.current_location?.district_en !== data.district) return false
      return true
    })

    const profileIds = filtered.map((r) => r.id)
    const { data: photoRows } =
      profileIds.length > 0
        ? await supabase
            .from('profile_photos')
            .select('profile_id, blurred_storage_path, visibility_rule')
            .in('profile_id', profileIds)
            .eq('moderation_status', 'approved')
            .eq('is_primary', true)
        : { data: [] }

    const photoMap = new Map<string, string | null>()
    for (const p of photoRows ?? []) {
      if (p.visibility_rule !== 'hidden_until_unlock' && p.blurred_storage_path) {
        const signed = await createShortLivedSignedUrl(
          'profile-photos',
          p.blurred_storage_path as string,
          90,
        )
        photoMap.set(p.profile_id as string, signed)
      } else {
        photoMap.set(p.profile_id as string, null)
      }
    }

    return {
      items: filtered.map((r) => ({
        ...mapRowToSafePreview(r, photoMap.has(r.id)),
        blurredPhotoUrl: photoMap.get(r.id) ?? null,
      })),
      total: count ?? filtered.length,
      page: data.page,
      pageSize: data.pageSize,
    }
  })

export const getProfileDetailByCodeFn = createServerFn({ method: 'GET' })
  .validator((input: unknown) => z.object({ biodataCode: z.string().min(4) }).parse(input))
  .handler(async ({ data }) => {
    const { user, account } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()

    const { data: profile, error } = await supabase
      .from('profiles')
      .select(
        `
        *,
        origin_location:bd_locations!profiles_origin_location_id_fkey(division_en, division_bn, district_en, district_bn, upazila_en, upazila_bn),
        current_location:bd_locations!profiles_current_location_id_fkey(division_en, division_bn, district_en, district_bn, upazila_en, upazila_bn)
      `,
      )
      .eq('biodata_code', data.biodataCode)
      .maybeSingle()

    if (error || !profile) {
      throw new Error('Biodata not found or access restricted')
    }

    const isOwnerOrGuardian =
      profile.owner_account_id === user.id || profile.primary_guardian_account_id === user.id

    if (
      !isOwnerOrGuardian &&
      account.role !== 'moderator' &&
      account.role !== 'super_admin' &&
      account.account_status !== 'active'
    ) {
      throw new Error('Complete verification to view full biodatas')
    }

    // Check if contact is unlocked with current viewer
    const { data: unlockedPrivate } = await supabase
      .from('profile_private_details')
      .select('*')
      .eq('profile_id', profile.id as string)
      .maybeSingle()

    const hasContactAccess = Boolean(unlockedPrivate)

    // Photos via short-lived signed URLs (NEVER public URLs)
    const { data: photoRows } = await supabase
      .from('profile_photos')
      .select('id, original_storage_path, blurred_storage_path, visibility_rule, is_primary')
      .eq('profile_id', profile.id as string)
      .eq('moderation_status', 'approved')
      .order('is_primary', { ascending: false })

    const photos = await Promise.all(
      (photoRows ?? []).map(async (p) => {
        const canSeeOriginal =
          isOwnerOrGuardian ||
          p.visibility_rule === 'visible_to_verified' ||
          hasContactAccess

        const targetPath = canSeeOriginal
          ? (p.original_storage_path as string)
          : p.visibility_rule === 'blurred_until_unlock'
            ? (p.blurred_storage_path as string | null)
            : null

        return {
          id: p.id as string,
          isPrimary: p.is_primary as boolean,
          isBlurred: !canSeeOriginal,
          url: targetPath ? await createShortLivedSignedUrl('profile-photos', targetPath, 90) : null,
        }
      }),
    )

    const { data: shortlistRow } = await supabase
      .from('shortlists')
      .select('id')
      .eq('account_id', user.id)
      .eq('target_profile_id', profile.id as string)
      .maybeSingle()

    // Never leak raw DOB to non-owners; compute age only
    const safeProfile = {
      id: profile.id as string,
      biodata_code: profile.biodata_code as string,
      gender: profile.gender as 'groom' | 'bride',
      age: computeAgeDhaka(profile.date_of_birth as string),
      marital_status: profile.marital_status as string,
      height_cm: profile.height_cm as number | null,
      complexion: profile.complexion as string | null,
      education_level: profile.education_level as string,
      education_summary: profile.education_summary as string,
      occupation_category: profile.occupation_category as string,
      occupation_summary: profile.occupation_summary as string,
      religious_practice: profile.religious_practice,
      family_overview: profile.family_overview as string,
      about_me: profile.about_me as string,
      partner_preferences: profile.partner_preferences,
      requires_guardian_approval: profile.requires_guardian_approval as boolean,
      verification_tier: profile.verification_tier as string,
      visibility_status: profile.visibility_status as string,
      origin_location: profile.origin_location,
      current_location: profile.current_location,
    }

    return {
      profile: safeProfile,
      photos,
      isShortlisted: Boolean(shortlistRow),
      unlockedContact: unlockedPrivate ?? null,
      isOwnerOrGuardian,
    }
  })

export const toggleShortlistFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => z.object({ targetProfileId: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()

    const { data: existing } = await supabase
      .from('shortlists')
      .select('id')
      .eq('account_id', user.id)
      .eq('target_profile_id', data.targetProfileId)
      .maybeSingle()

    if (existing) {
      await supabase.from('shortlists').delete().eq('id', existing.id)
      return { shortlisted: false }
    }

    const { error } = await supabase.from('shortlists').insert({
      account_id: user.id,
      target_profile_id: data.targetProfileId,
    })
    if (error) throw new Error(error.message)
    return { shortlisted: true }
  })

export const sendProposalFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => proposalCreateSchema.parse(input))
  .handler(async ({ data }) => {
    const { user, account } = await requireAuthenticatedContext()
    if (account.account_status !== 'active') {
      throw new Error('Your account must be verified before sending proposals')
    }

    await enforceRateLimit({
      bucketKey: `proposal_send:${user.id}`,
      maxAttempts: 5,
      windowSeconds: 86400,
    })

    const supabase = getSupabaseServerClient()
    const admin = getSupabaseAdminClient()

    const [{ data: sender }, { data: receiver }] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, gender, requires_guardian_approval, owner_account_id, biodata_code')
        .eq('id', data.senderProfileId)
        .single(),
      supabase
        .from('profiles')
        .select('id, gender, requires_guardian_approval, owner_account_id, primary_guardian_account_id, biodata_code')
        .eq('id', data.receiverProfileId)
        .single(),
    ])

    if (!sender || !receiver) throw new Error('Profile not found')
    if (sender.gender === receiver.gender) {
      throw new Error('Proposals may only be sent between bride and groom profiles')
    }

    const isGuardianInitiated = account.role === 'guardian' || sender.owner_account_id !== user.id
    const needsSenderGuardian = Boolean(sender.requires_guardian_approval) && !isGuardianInitiated

    const { data: proposal, error } = await supabase
      .from('proposals')
      .insert({
        sender_profile_id: sender.id,
        receiver_profile_id: receiver.id,
        initiated_by_account_id: user.id,
        sender_guardian_status: needsSenderGuardian ? 'pending' : 'approved',
        receiver_guardian_status: receiver.requires_guardian_approval ? 'pending' : 'not_required',
        status: needsSenderGuardian ? 'awaiting_sender_guardian' : 'sent',
        intro_note: data.introNote,
      })
      .select('id, status')
      .single()

    if (error) throw new Error(error.message)

    // Notify receiver if not awaiting sender guardian
    if (!needsSenderGuardian) {
      const recipients = [
        receiver.owner_account_id as string | null,
        receiver.primary_guardian_account_id as string | null,
      ].filter((id): id is string => Boolean(id))

      for (const recipientId of recipients) {
        await admin.from('notifications').insert({
          recipient_account_id: recipientId,
          type: 'proposal_received',
          title_en: 'New Nikah Proposal Received',
          title_bn: 'নতুন বিবাহ প্রস্তাব এসেছে',
          body_en: `Biodata ${sender.biodata_code} sent a matrimonial proposal.`,
          body_bn: `বায়োডাটা ${sender.biodata_code} একটি বিবাহ প্রস্তাব পাঠিয়েছে।`,
          action_url: '/proposals',
        })
      }
    }

    return proposal
  })

export const respondProposalFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        proposalId: z.string().uuid(),
        action: z.enum([
          'guardian_approve_sender',
          'guardian_reject_sender',
          'guardian_approve_receiver',
          'guardian_reject_receiver',
          'accept',
          'decline',
          'withdraw',
          'shortlist',
        ]),
        responseNote: z.string().trim().max(400).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const admin = getSupabaseAdminClient()

    const { data: proposal, error } = await supabase
      .from('proposals')
      .select('*')
      .eq('id', data.proposalId)
      .single()

    if (error || !proposal) throw new Error('Proposal not found')

    let nextStatus = proposal.status as string
    let nextSenderGuardian = proposal.sender_guardian_status as string
    let nextReceiverGuardian = proposal.receiver_guardian_status as string

    switch (data.action) {
      case 'guardian_approve_sender':
        nextSenderGuardian = 'approved'
        nextStatus = 'sent'
        break
      case 'guardian_reject_sender':
        nextSenderGuardian = 'rejected'
        nextStatus = 'declined'
        break
      case 'guardian_approve_receiver':
        nextReceiverGuardian = 'approved'
        if (proposal.status === 'accepted') nextStatus = 'accepted'
        break
      case 'guardian_reject_receiver':
        nextReceiverGuardian = 'rejected'
        nextStatus = 'declined'
        break
      case 'shortlist':
        nextStatus = 'shortlisted'
        break
      case 'accept':
        nextStatus = 'accepted'
        break
      case 'decline':
        nextStatus = 'declined'
        break
      case 'withdraw':
        nextStatus = 'withdrawn'
        break
    }

    const { error: updErr } = await supabase
      .from('proposals')
      .update({
        status: nextStatus,
        sender_guardian_status: nextSenderGuardian,
        receiver_guardian_status: nextReceiverGuardian,
        response_note: data.responseNote ?? proposal.response_note,
        responded_at: new Date().toISOString(),
      })
      .eq('id', proposal.id)

    if (updErr) throw new Error(updErr.message)

    // Initialize contact_unlocks record when proposal is accepted
    // and receiver guardian requirement (if any) is satisfied
    const guardianOk =
      nextReceiverGuardian === 'not_required' || nextReceiverGuardian === 'approved'

    if (nextStatus === 'accepted' && guardianOk) {
      await admin.from('contact_unlocks').upsert(
        {
          proposal_id: proposal.id,
          sender_contact_shared: true,
          receiver_contact_shared: true,
          share_guardian_contact_only: true,
          unlocked_at: new Date().toISOString(),
        },
        { onConflict: 'proposal_id' },
      )
    }

    // Notify sender owner on response
    const { data: senderProfile } = await admin
      .from('profiles')
      .select('owner_account_id, primary_guardian_account_id')
      .eq('id', proposal.sender_profile_id)
      .single()

    if (senderProfile?.owner_account_id && senderProfile.owner_account_id !== user.id) {
      await admin.from('notifications').insert({
        recipient_account_id: senderProfile.owner_account_id,
        type: 'proposal_updated',
        title_en: `Proposal ${nextStatus}`,
        title_bn: 'প্রস্তাবের অবস্থা হালনাগাদ হয়েছে',
        body_en: `Your Nikah proposal status changed to ${nextStatus}.`,
        body_bn: `আপনার বিবাহ প্রস্তাবের বর্তমান অবস্থা: ${nextStatus}।`,
        action_url: '/proposals',
      })
    }

    return { status: nextStatus }
  })

export const updateContactConsentFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        proposalId: z.string().uuid(),
        shareGuardianContactOnly: z.boolean().optional(),
        revoke: z.boolean().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()

    if (data.revoke) {
      const { error } = await supabase
        .from('contact_unlocks')
        .update({
          revoked_at: new Date().toISOString(),
          revoked_by_account_id: user.id,
        })
        .eq('proposal_id', data.proposalId)
      if (error) throw new Error(error.message)
      return { revoked: true }
    }

    const { error } = await supabase
      .from('contact_unlocks')
      .update({
        share_guardian_contact_only: data.shareGuardianContactOnly ?? true,
        revoked_at: null,
      })
      .eq('proposal_id', data.proposalId)

    if (error) throw new Error(error.message)
    return { updated: true }
  })

export const getMyProposalsWorkspaceFn = createServerFn({ method: 'GET' }).handler(async () => {
  const { user } = await requireAuthenticatedContext()
  const supabase = getSupabaseServerClient()

  const { data: proposals, error } = await supabase
    .from('proposals')
    .select(
      `
      *,
      sender_profile:profiles!proposals_sender_profile_id_fkey(id, biodata_code, gender, education_level, occupation_category, owner_account_id, primary_guardian_account_id),
      receiver_profile:profiles!proposals_receiver_profile_id_fkey(id, biodata_code, gender, education_level, occupation_category, owner_account_id, primary_guardian_account_id),
      contact_unlock:contact_unlocks(*)
    `,
    )
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  // Fetch unlocked private contact rows permitted by RLS
  const { data: unlockedContacts } = await supabase
    .from('profile_private_details')
    .select('profile_id, guardian_name, guardian_relationship, guardian_phone_e164, personal_phone_e164, whatsapp_e164')

  return {
    currentUserId: user.id,
    proposals: proposals ?? [],
    unlockedContacts: unlockedContacts ?? [],
  }
})
