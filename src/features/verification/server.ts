import crypto from 'node:crypto'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { requireAuthenticatedContext } from '@/features/auth/guards.server'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { enforceRateLimit, hashDocumentIdentifier } from '@/lib/security/rate-limit'
import { verificationSubmissionSchema } from '@/lib/validation/schemas'

export const getMyVerificationsFn = createServerFn({ method: 'GET' }).handler(async () => {
  const { user, account } = await requireAuthenticatedContext()
  const supabase = getSupabaseServerClient()

  const { data: submissions, error } = await supabase
    .from('verification_submissions')
    .select(
      'id, verification_type, claimed_dob, status, rejection_reason, reviewed_at, created_at',
    )
    .eq('account_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return {
    accountStatus: account.account_status,
    emailVerifiedAt: account.email_verified_at,
    submissions: submissions ?? [],
  }
})

export const uploadVerificationDocFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) =>
    z
      .object({
        base64Data: z.string().min(32),
        mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
        slot: z.enum(['front', 'back', 'selfie']),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    await enforceRateLimit({
      bucketKey: `kyc_upload:${user.id}`,
      maxAttempts: 8,
      windowSeconds: 3600,
    })

    const clean = data.base64Data.replace(/^data:[^;]+;base64,/, '')
    const buffer = Buffer.from(clean, 'base64')
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      throw new Error('Document must be under 5 MB')
    }

    const ext =
      data.mimeType === 'application/pdf'
        ? 'pdf'
        : data.mimeType === 'image/png'
          ? 'png'
          : data.mimeType === 'image/webp'
            ? 'webp'
            : 'jpg'

    const storagePath = `${user.id}/${Date.now()}_${data.slot}_${crypto.randomUUID()}.${ext}`
    const admin = getSupabaseAdminClient()

    const { error } = await admin.storage
      .from('verification-docs')
      .upload(storagePath, buffer, {
        contentType: data.mimeType,
        upsert: false,
      })

    if (error) throw new Error(error.message)
    return { storagePath }
  })

export const submitVerificationFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => verificationSubmissionSchema.parse(input))
  .handler(async ({ data }) => {
    const { user } = await requireAuthenticatedContext()
    await enforceRateLimit({
      bucketKey: `kyc_submit:${user.id}`,
      maxAttempts: 5,
      windowSeconds: 86400,
    })

    const docHash = hashDocumentIdentifier(data.documentIdentifier)
    const admin = getSupabaseAdminClient()

    // Check if document hash is linked to a banned account
    const { data: bannedMatch } = await admin
      .from('verification_submissions')
      .select('account_id, accounts!inner(account_status)')
      .eq('document_identifier_hash', docHash)
      .neq('account_id', user.id)
      .limit(1)
      .maybeSingle()

    if (bannedMatch) {
      const linkedAcc = bannedMatch.accounts as unknown as { account_status?: string }
      if (linkedAcc?.account_status === 'banned') {
        throw new Error('This identity document cannot be used for registration.')
      }
    }

    const supabase = getSupabaseServerClient()
    const { data: created, error } = await supabase
      .from('verification_submissions')
      .insert({
        account_id: user.id,
        profile_id: data.profileId ?? null,
        verification_type: data.verificationType,
        document_front_path: data.documentFrontPath,
        document_back_path: data.documentBackPath ?? null,
        selfie_path: data.selfiePath ?? null,
        claimed_dob: data.claimedDob,
        document_identifier_hash: docHash,
        status: 'pending',
      })
      .select('id, status')
      .single()

    if (error) throw new Error(error.message)

    await admin
      .from('accounts')
      .update({ account_status: 'pending_verification' })
      .eq('id', user.id)
      .in('account_status', ['onboarding', 'pending_verification'])

    await admin.from('notifications').insert({
      recipient_account_id: user.id,
      type: 'verification_submitted',
      title_en: 'Verification Submitted',
      title_bn: 'পরিচয় যাচাই জমা দেওয়া হয়েছে',
      body_en: 'Your identity verification documents are awaiting moderator review.',
      body_bn: 'আপনার পরিচয় যাচাইকরণের নথি মডারেশন পর্যালোচনার অপেক্ষায় রয়েছে।',
      action_url: '/settings/verification',
    })

    return created
  })
