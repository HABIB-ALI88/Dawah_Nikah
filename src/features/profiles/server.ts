import crypto from 'node:crypto'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { requireAuthenticatedContext } from '@/features/auth/guards.server'
import { calculateProfileCompletion } from './helpers'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { createShortLivedSignedUrl, processPrivateProfilePhoto } from '@/lib/security/image-processor'
import { enforceRateLimit } from '@/lib/security/rate-limit'
import type { ProfilePrivateDetails, ProfileRecord } from '@/lib/types/database'
import { biodataSchema, privateDetailsSchema } from '@/lib/validation/schemas'

export const getMyProfileWorkspaceFn = createServerFn({ method: 'GET' }).handler(async () => {
  const { user, account } = await requireAuthenticatedContext()
  const supabase = getSupabaseServerClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .or(`owner_account_id.eq.${user.id},primary_guardian_account_id.eq.${user.id}`)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle<ProfileRecord>()

  let privateDetails: ProfilePrivateDetails | null = null
  let photos: Array<{
    id: string
    is_primary: boolean
    visibility_rule: string
    moderation_status: string
    rejection_reason: string | null
    preview_url: string | null
  }> = []

  if (profile) {
    const { data: pii } = await supabase
      .from('profile_private_details')
      .select('*')
      .eq('profile_id', profile.id)
      .maybeSingle<ProfilePrivateDetails>()
    privateDetails = pii ?? null

    const { data: photoRows } = await supabase
      .from('profile_photos')
      .select('id, original_storage_path, is_primary, visibility_rule, moderation_status, rejection_reason')
      .eq('profile_id', profile.id)
      .order('is_primary', { ascending: false })

    if (photoRows && photoRows.length > 0) {
      photos = await Promise.all(
        photoRows.map(async (row) => ({
          id: row.id as string,
          is_primary: row.is_primary as boolean,
          visibility_rule: row.visibility_rule as string,
          moderation_status: row.moderation_status as string,
          rejection_reason: (row.rejection_reason as string | null) ?? null,
          preview_url: await createShortLivedSignedUrl(
            'profile-photos',
            row.original_storage_path as string,
            120,
          ),
        })),
      )
    }
  }

  return {
    account,
    profile: profile ?? null,
    privateDetails,
    photos,
  }
})

export const upsertMyBiodataFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        profileId: z.string().uuid().optional(),
        payload: biodataSchema,
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { user, account } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const p = data.payload

    let existingProfile: ProfileRecord | null = null
    if (data.profileId) {
      const { data: found } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.profileId)
        .maybeSingle<ProfileRecord>()
      existingProfile = found ?? null
    } else {
      const { data: found } = await supabase
        .from('profiles')
        .select('*')
        .eq('owner_account_id', user.id)
        .maybeSingle<ProfileRecord>()
      existingProfile = found ?? null
    }

    const { data: hasPii } = existingProfile
      ? await supabase
          .from('profile_private_details')
          .select('profile_id')
          .eq('profile_id', existingProfile.id)
          .maybeSingle()
      : { data: null }

    const nextCompletion = calculateProfileCompletion(
      {
        gender: p.gender,
        date_of_birth: p.dateOfBirth,
        marital_status: p.maritalStatus,
        origin_location_id: p.originLocationId,
        current_location_id: p.currentLocationId,
        education_level: p.educationLevel,
        education_summary: p.educationSummary,
        occupation_category: p.occupationCategory,
        occupation_summary: p.occupationSummary,
        about_me: p.aboutMe,
        family_overview: p.familyOverview,
      },
      Boolean(hasPii),
    )

    // Any substantial edit to a published profile requires moderator re-check
    const nextVisibility =
      existingProfile?.visibility_status === 'published'
        ? 'pending_review'
        : existingProfile?.visibility_status ?? 'draft'

    const recordPayload = {
      profile_for: p.profileFor,
      gender: p.gender,
      date_of_birth: p.dateOfBirth,
      marital_status: p.maritalStatus,
      height_cm: p.heightCm ?? null,
      complexion: p.complexion ?? null,
      origin_location_id: p.originLocationId,
      current_location_id: p.currentLocationId,
      education_level: p.educationLevel,
      education_summary: p.educationSummary,
      occupation_category: p.occupationCategory,
      occupation_summary: p.occupationSummary,
      religious_practice: p.religiousPractice,
      family_overview: p.familyOverview,
      about_me: p.aboutMe,
      partner_preferences: p.partnerPreferences,
      requires_guardian_approval: p.requiresGuardianApproval,
      completion_percentage: nextCompletion,
      visibility_status: nextVisibility,
    }

    if (existingProfile) {
      const { data: updated, error } = await supabase
        .from('profiles')
        .update(recordPayload)
        .eq('id', existingProfile.id)
        .select('*')
        .single<ProfileRecord>()

      if (error) throw new Error(error.message)
      return updated
    }

    const insertPayload = {
      ...recordPayload,
      owner_account_id: p.profileFor === 'self' ? user.id : null,
      primary_guardian_account_id:
        account.role === 'guardian' || p.profileFor === 'ward' ? user.id : null,
    }

    const { data: created, error } = await supabase
      .from('profiles')
      .insert(insertPayload)
      .select('*')
      .single<ProfileRecord>()

    if (error) throw new Error(error.message)
    return created
  })

export const upsertPrivateDetailsFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        profileId: z.string().uuid(),
        details: privateDetailsSchema,
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const d = data.details

    const { error } = await supabase.from('profile_private_details').upsert(
      {
        profile_id: data.profileId,
        full_legal_name: d.fullLegalName,
        personal_phone_e164: d.personalPhoneE164,
        whatsapp_e164: d.whatsappE164 ?? null,
        guardian_name: d.guardianName,
        guardian_relationship: d.guardianRelationship,
        guardian_phone_e164: d.guardianPhoneE164,
        current_address_detail: d.currentAddressDetail,
        institution_or_employer: d.institutionOrEmployer ?? null,
      },
      { onConflict: 'profile_id' },
    )

    if (error) throw new Error(error.message)

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.profileId)
      .single<ProfileRecord>()

    if (profile) {
      const completion = calculateProfileCompletion(profile, true)
      await supabase
        .from('profiles')
        .update({ completion_percentage: completion })
        .eq('id', profile.id)
    }

    return { saved: true }
  })

export const submitProfileForReviewFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => z.object({ profileId: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.profileId)
      .single<ProfileRecord>()

    if (error || !profile) throw new Error('Profile not found')
    if (profile.completion_percentage < 80) {
      throw new Error('Please complete at least 80% of your biodata and private contact details first')
    }

    const { error: updErr } = await supabase
      .from('profiles')
      .update({ visibility_status: 'pending_review' })
      .eq('id', profile.id)

    if (updErr) throw new Error(updErr.message)

    const admin = getSupabaseAdminClient()
    await admin.from('notifications').insert({
      recipient_account_id: user.id,
      type: 'profile_submitted',
      title_en: 'Biodata Submitted for Review',
      title_bn: 'বায়োডাটা পর্যালোচনার জন্য জমা দেওয়া হয়েছে',
      body_en: `Biodata ${profile.biodata_code} is now in the moderation queue.`,
      body_bn: `বায়োডাটা ${profile.biodata_code} এখন মডারেশন তালিকায় রয়েছে।`,
      action_url: '/dashboard',
    })

    return { submitted: true }
  })

export const updateProfileVisibilityFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        profileId: z.string().uuid(),
        action: z.enum(['pause', 'resume', 'married_closed']),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id, visibility_status, published_at')
      .eq('id', data.profileId)
      .single<{ id: string; visibility_status: string; published_at: string | null }>()

    if (error || !profile) throw new Error('Profile not found')

    let nextStatus = profile.visibility_status
    if (data.action === 'pause') {
      nextStatus = 'paused'
    } else if (data.action === 'married_closed') {
      nextStatus = 'married_closed'
    } else if (data.action === 'resume') {
      if (!profile.published_at) {
        throw new Error('Profile must be approved by moderation before publishing')
      }
      nextStatus = 'published'
    }

    const { error: updErr } = await supabase
      .from('profiles')
      .update({ visibility_status: nextStatus })
      .eq('id', profile.id)

    if (updErr) throw new Error(updErr.message)
    return { visibilityStatus: nextStatus }
  })

export const uploadProfilePhotoFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        profileId: z.string().uuid(),
        base64Data: z.string().min(32),
        visibilityRule: z
          .enum(['hidden_until_unlock', 'blurred_until_unlock', 'visible_to_verified'])
          .default('blurred_until_unlock'),
        isPrimary: z.boolean().default(true),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    await enforceRateLimit({
      bucketKey: `photo_upload:${user.id}`,
      maxAttempts: 10,
      windowSeconds: 3600,
    })

    const supabase = getSupabaseServerClient()
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', data.profileId)
      .maybeSingle()

    if (!profile) throw new Error('Unauthorized profile access')

    const cleanBase64 = data.base64Data.replace(/^data:image\/\w+;base64,/, '')
    const rawBuffer = Buffer.from(cleanBase64, 'base64')
    const { cleanOriginalWebp, blurredPreviewWebp } = await processPrivateProfilePhoto(rawBuffer)

    const photoUuid = crypto.randomUUID()
    const originalPath = `${user.id}/${data.profileId}/${photoUuid}.webp`
    const blurredPath = `${user.id}/${data.profileId}/${photoUuid}_blur.webp`

    const admin = getSupabaseAdminClient()
    const [origUpload, blurUpload] = await Promise.all([
      admin.storage.from('profile-photos').upload(originalPath, cleanOriginalWebp, {
        contentType: 'image/webp',
        upsert: false,
      }),
      admin.storage.from('profile-photos').upload(blurredPath, blurredPreviewWebp, {
        contentType: 'image/webp',
        upsert: false,
      }),
    ])

    if (origUpload.error || blurUpload.error) {
      throw new Error(origUpload.error?.message ?? blurUpload.error?.message ?? 'Upload failed')
    }

    if (data.isPrimary) {
      await supabase
        .from('profile_photos')
        .update({ is_primary: false })
        .eq('profile_id', data.profileId)
    }

    const { data: inserted, error: insErr } = await supabase
      .from('profile_photos')
      .insert({
        profile_id: data.profileId,
        original_storage_path: originalPath,
        blurred_storage_path: blurredPath,
        is_primary: data.isPrimary,
        visibility_rule: data.visibilityRule,
        moderation_status: 'pending',
      })
      .select('id')
      .single()

    if (insErr) throw new Error(insErr.message)
    return { photoId: inserted.id as string }
  })

export const deleteProfilePhotoFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => z.object({ photoId: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    await requireAuthenticatedContext()
    const supabase = getSupabaseServerClient()
    const { data: row } = await supabase
      .from('profile_photos')
      .select('id, original_storage_path, blurred_storage_path')
      .eq('id', data.photoId)
      .maybeSingle<{
        id: string
        original_storage_path: string
        blurred_storage_path: string | null
      }>()

    if (!row) throw new Error('Photo not found or unauthorized')

    const { error } = await supabase.from('profile_photos').delete().eq('id', row.id)
    if (error) throw new Error(error.message)

    const admin = getSupabaseAdminClient()
    const paths = [row.original_storage_path, row.blurred_storage_path].filter(
      (p): p is string => Boolean(p),
    )
    if (paths.length > 0) {
      await admin.storage.from('profile-photos').remove(paths)
    }
    return { deleted: true }
  })
