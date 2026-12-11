import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { requireStaffContext } from '@/features/auth/guards.server'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import { createShortLivedSignedUrl } from '@/lib/security/image-processor'

async function writeAuditLog(params: {
  actorId: string
  actorRole: 'moderator' | 'super_admin'
  action: string
  resourceType: string
  resourceId: string
  reason: string
  metadata?: Record<string, unknown>
}) {
  const admin = getSupabaseAdminClient()
  await admin.from('moderation_audit_logs').insert({
    actor_account_id: params.actorId,
    actor_role: params.actorRole,
    action: params.action,
    resource_type: params.resourceType,
    resource_id: params.resourceId,
    reason: params.reason,
    metadata: params.metadata ?? {},
  })
}

export const getAdminOverviewFn = createServerFn({ method: 'GET' }).handler(async () => {
  await requireStaffContext()
  const admin = getSupabaseAdminClient()

  const [
    { count: pendingVerifications },
    { count: pendingProfiles },
    { count: pendingPhotos },
    { count: openReports },
    { count: criticalReports },
    { count: activeAccounts },
  ] = await Promise.all([
    admin
      .from('verification_submissions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending'),
    admin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('visibility_status', 'pending_review'),
    admin
      .from('profile_photos')
      .select('*', { count: 'exact', head: true })
      .eq('moderation_status', 'pending'),
    admin
      .from('reports')
      .select('*', { count: 'exact', head: true })
      .in('status', ['open', 'investigating']),
    admin
      .from('reports')
      .select('*', { count: 'exact', head: true })
      .eq('priority', 'critical')
      .in('status', ['open', 'investigating']),
    admin
      .from('accounts')
      .select('*', { count: 'exact', head: true })
      .eq('account_status', 'active'),
  ])

  return {
    pendingVerifications: pendingVerifications ?? 0,
    pendingProfiles: pendingProfiles ?? 0,
    pendingPhotos: pendingPhotos ?? 0,
    openReports: openReports ?? 0,
    criticalReports: criticalReports ?? 0,
    activeAccounts: activeAccounts ?? 0,
  }
})

export const getVerificationQueueFn = createServerFn({ method: 'GET' }).handler(async () => {
  const { account } = await requireStaffContext()
  const admin = getSupabaseAdminClient()

  const { data: items, error } = await admin
    .from('verification_submissions')
    .select(
      `
      id,
      account_id,
      profile_id,
      verification_type,
      document_front_path,
      document_back_path,
      selfie_path,
      claimed_dob,
      status,
      rejection_reason,
      created_at,
      account:accounts!verification_submissions_account_id_fkey(email, role, account_status)
    `,
    )
    .in('status', ['pending', 'in_review'])
    .order('created_at', { ascending: true })
    .limit(25)

  if (error) throw new Error(error.message)

  // Generate audited 120s signed URLs for verification documents
  const enriched = await Promise.all(
    (items ?? []).map(async (item) => {
      const frontUrl = await createShortLivedSignedUrl(
        'verification-docs',
        item.document_front_path as string,
        120,
      )
      const backUrl = item.document_back_path
        ? await createShortLivedSignedUrl('verification-docs', item.document_back_path as string, 120)
        : null
      const selfieUrl = item.selfie_path
        ? await createShortLivedSignedUrl('verification-docs', item.selfie_path as string, 120)
        : null

      return {
        ...item,
        frontUrl,
        backUrl,
        selfieUrl,
      }
    }),
  )

  if (enriched.length > 0) {
    await writeAuditLog({
      actorId: account.id,
      actorRole: account.role as 'moderator' | 'super_admin',
      action: 'view_verification_queue',
      resourceType: 'verification_submissions',
      resourceId: 'batch',
      reason: 'Moderator opened KYC verification queue',
      metadata: { count: enriched.length },
    })
  }

  return enriched
})

export const reviewVerificationFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        submissionId: z.string().uuid(),
        decision: z.enum(['approved', 'rejected']),
        reason: z.string().trim().min(3).max(500),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { account } = await requireStaffContext()
    const admin = getSupabaseAdminClient()

    const { data: sub, error } = await admin
      .from('verification_submissions')
      .select('*')
      .eq('id', data.submissionId)
      .single()

    if (error || !sub) throw new Error('Submission not found')

    const purgeAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    await admin
      .from('verification_submissions')
      .update({
        status: data.decision,
        reviewer_account_id: account.id,
        reviewer_notes: data.reason,
        rejection_reason: data.decision === 'rejected' ? data.reason : null,
        reviewed_at: new Date().toISOString(),
        purge_scheduled_at: purgeAt,
      })
      .eq('id', sub.id)

    if (data.decision === 'approved') {
      await admin
        .from('accounts')
        .update({ account_status: 'active' })
        .eq('id', sub.account_id)

      await admin
        .from('profiles')
        .update({ verification_tier: 'id_verified' })
        .eq('owner_account_id', sub.account_id)
    }

    await admin.from('notifications').insert({
      recipient_account_id: sub.account_id,
      type: 'verification_decision',
      title_en:
        data.decision === 'approved'
          ? 'Identity Verification Approved'
          : 'Identity Verification Rejected',
      title_bn:
        data.decision === 'approved'
          ? 'পরিচয় যাচাই অনুমোদিত হয়েছে'
          : 'পরিচয় যাচাই প্রত্যাখ্যাত হয়েছে',
      body_en:
        data.decision === 'approved'
          ? 'Your account is now active and verified.'
          : `Reason: ${data.reason}`,
      body_bn:
        data.decision === 'approved'
          ? 'আপনার অ্যাকাউন্ট এখন সক্রিয় ও যাচাইকৃত।'
          : `কারণ: ${data.reason}`,
      action_url: '/dashboard',
    })

    await writeAuditLog({
      actorId: account.id,
      actorRole: account.role as 'moderator' | 'super_admin',
      action: `verification_${data.decision}`,
      resourceType: 'verification_submissions',
      resourceId: sub.id as string,
      reason: data.reason,
    })

    return { updated: true }
  })

export const getProfileModerationQueueFn = createServerFn({ method: 'GET' }).handler(async () => {
  await requireStaffContext()
  const admin = getSupabaseAdminClient()

  const [{ data: profiles }, { data: photos }] = await Promise.all([
    admin
      .from('profiles')
      .select('*')
      .in('visibility_status', ['pending_review', 'suspended_review'])
      .order('updated_at', { ascending: true })
      .limit(30),
    admin
      .from('profile_photos')
      .select('*, profile:profiles(biodata_code)')
      .eq('moderation_status', 'pending')
      .order('created_at', { ascending: true })
      .limit(30),
  ])

  const photosWithUrls = await Promise.all(
    (photos ?? []).map(async (p) => ({
      ...p,
      signedUrl: await createShortLivedSignedUrl(
        'profile-photos',
        p.original_storage_path as string,
        120,
      ),
    })),
  )

  return {
    profiles: profiles ?? [],
    photos: photosWithUrls,
  }
})

export const moderateProfileFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        profileId: z.string().uuid(),
        decision: z.enum(['published', 'changes_requested', 'rejected']),
        notes: z.string().trim().min(3).max(500),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { account } = await requireStaffContext()
    const admin = getSupabaseAdminClient()

    const { data: profile, error } = await admin
      .from('profiles')
      .update({
        visibility_status: data.decision,
        moderation_notes: data.notes,
        published_at: data.decision === 'published' ? new Date().toISOString() : undefined,
      })
      .eq('id', data.profileId)
      .select('id, owner_account_id, biodata_code')
      .single()

    if (error || !profile) throw new Error(error?.message ?? 'Profile not found')

    if (profile.owner_account_id) {
      await admin.from('notifications').insert({
        recipient_account_id: profile.owner_account_id,
        type: 'profile_moderation',
        title_en: `Biodata ${data.decision.replace('_', ' ')}`,
        title_bn: 'বায়োডাটা পর্যালোচনা সম্পন্ন হয়েছে',
        body_en: `${profile.biodata_code}: ${data.notes}`,
        body_bn: `${profile.biodata_code}: ${data.notes}`,
        action_url: '/dashboard',
      })
    }

    await writeAuditLog({
      actorId: account.id,
      actorRole: account.role as 'moderator' | 'super_admin',
      action: `profile_${data.decision}`,
      resourceType: 'profiles',
      resourceId: data.profileId,
      reason: data.notes,
    })

    return { updated: true }
  })

export const moderatePhotoFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        photoId: z.string().uuid(),
        decision: z.enum(['approved', 'rejected']),
        reason: z.string().trim().min(3).max(300),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { account } = await requireStaffContext()
    const admin = getSupabaseAdminClient()

    const { error } = await admin
      .from('profile_photos')
      .update({
        moderation_status: data.decision,
        moderated_by: account.id,
        moderated_at: new Date().toISOString(),
        rejection_reason: data.decision === 'rejected' ? data.reason : null,
      })
      .eq('id', data.photoId)

    if (error) throw new Error(error.message)

    await writeAuditLog({
      actorId: account.id,
      actorRole: account.role as 'moderator' | 'super_admin',
      action: `photo_${data.decision}`,
      resourceType: 'profile_photos',
      resourceId: data.photoId,
      reason: data.reason,
    })

    return { updated: true }
  })

export const getReportsQueueFn = createServerFn({ method: 'GET' }).handler(async () => {
  await requireStaffContext()
  const admin = getSupabaseAdminClient()
  const { data, error } = await admin
    .from('reports')
    .select(
      `
      *,
      target_profile:profiles!reports_target_profile_id_fkey(id, biodata_code, visibility_status, owner_account_id)
    `,
    )
    .order('priority', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) throw new Error(error.message)
  return data ?? []
})

export const resolveReportFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        reportId: z.string().uuid(),
        status: z.enum(['investigating', 'resolved', 'dismissed']),
        resolutionNotes: z.string().trim().min(5).max(500),
        suspendTargetAccount: z.boolean().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { account } = await requireStaffContext()
    const admin = getSupabaseAdminClient()

    const { data: report, error } = await admin
      .from('reports')
      .update({
        status: data.status,
        assigned_moderator_id: account.id,
        resolution_notes: data.resolutionNotes,
        resolved_at: data.status === 'resolved' || data.status === 'dismissed'
          ? new Date().toISOString()
          : null,
      })
      .eq('id', data.reportId)
      .select('id, target_profile_id')
      .single()

    if (error || !report) throw new Error(error?.message ?? 'Report not found')

    if (data.suspendTargetAccount && report.target_profile_id) {
      const { data: prof } = await admin
        .from('profiles')
        .select('owner_account_id')
        .eq('id', report.target_profile_id)
        .single()

      await admin
        .from('profiles')
        .update({ visibility_status: 'suspended_review' })
        .eq('id', report.target_profile_id)

      if (prof?.owner_account_id) {
        await admin
          .from('accounts')
          .update({ account_status: 'suspended' })
          .eq('id', prof.owner_account_id)
      }
    }

    await writeAuditLog({
      actorId: account.id,
      actorRole: account.role as 'moderator' | 'super_admin',
      action: `report_${data.status}`,
      resourceType: 'reports',
      resourceId: data.reportId,
      reason: data.resolutionNotes,
    })

    return { resolved: true }
  })

export const getAdminUsersAndGuardiansFn = createServerFn({ method: 'GET' }).handler(async () => {
  await requireStaffContext()
  const admin = getSupabaseAdminClient()

  const [{ data: users }, { data: guardianLinks }] = await Promise.all([
    admin
      .from('accounts')
      .select('id, email, role, account_status, email_verified_at, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
    admin
      .from('guardian_links')
      .select('*, profile:profiles(biodata_code)')
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  return {
    users: users ?? [],
    guardianLinks: guardianLinks ?? [],
  }
})

export const adminUpdateAccountFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        targetAccountId: z.string().uuid(),
        accountStatus: z.enum(['active', 'suspended', 'banned', 'deactivated']).optional(),
        role: z.enum(['candidate', 'guardian', 'moderator']).optional(),
        reason: z.string().trim().min(5).max(400),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { account } = await requireStaffContext()
    if (data.role && account.role !== 'super_admin') {
      throw new Error('Only super_admin can change account roles')
    }

    const admin = getSupabaseAdminClient()
    const updates: Record<string, string> = {}
    if (data.accountStatus) updates.account_status = data.accountStatus
    if (data.role) updates.role = data.role

    const { error } = await admin
      .from('accounts')
      .update(updates)
      .eq('id', data.targetAccountId)

    if (error) throw new Error(error.message)

    await writeAuditLog({
      actorId: account.id,
      actorRole: account.role as 'moderator' | 'super_admin',
      action: 'admin_update_account',
      resourceType: 'accounts',
      resourceId: data.targetAccountId,
      reason: data.reason,
      metadata: updates,
    })

    return { updated: true }
  })

export const getAuditLogsAndSettingsFn = createServerFn({ method: 'GET' }).handler(async () => {
  await requireStaffContext()
  const admin = getSupabaseAdminClient()

  const [{ data: logs }, { data: settings }] = await Promise.all([
    admin
      .from('moderation_audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100),
    admin.from('platform_settings').select('*').order('key'),
  ])

  return {
    logs: logs ?? [],
    settings: settings ?? [],
  }
})

export const updatePlatformSettingFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        key: z.string().min(2),
        value: z.record(z.unknown()),
        reason: z.string().trim().min(3).max(300),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { account } = await requireStaffContext()
    if (account.role !== 'super_admin') {
      throw new Error('Only super_admin can modify platform settings')
    }

    const admin = getSupabaseAdminClient()
    const { error } = await admin
      .from('platform_settings')
      .update({
        value: data.value,
        updated_by: account.id,
      })
      .eq('key', data.key)

    if (error) throw new Error(error.message)

    await writeAuditLog({
      actorId: account.id,
      actorRole: 'super_admin',
      action: 'update_platform_setting',
      resourceType: 'platform_settings',
      resourceId: data.key,
      reason: data.reason,
    })

    return { updated: true }
  })
