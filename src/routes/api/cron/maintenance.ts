import { createFileRoute } from '@tanstack/react-router'
import { getServerEnv } from '@/lib/env'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'

export const Route = createFileRoute('/api/cron/maintenance')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const env = getServerEnv()
        const authHeader = request.headers.get('authorization')

        if (!env.cronSecret || authHeader !== `Bearer ${env.cronSecret}`) {
          return Response.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if (!env.hasAdminKey) {
          return Response.json({ skipped: 'No admin key configured' }, { status: 200 })
        }

        const admin = getSupabaseAdminClient()
        const nowIso = new Date().toISOString()

        // 1. Purge expired KYC verification documents after retention window
        const { data: expiredDocs } = await admin
          .from('verification_submissions')
          .select('id, document_front_path, document_back_path, selfie_path')
          .in('status', ['approved', 'rejected'])
          .lte('purge_scheduled_at', nowIso)
          .limit(100)

        let purgedCount = 0
        for (const doc of expiredDocs ?? []) {
          const paths = [doc.document_front_path, doc.document_back_path, doc.selfie_path].filter(
            (p): p is string => Boolean(p),
          )
          if (paths.length > 0) {
            await admin.storage.from('verification-docs').remove(paths)
          }
          await admin
            .from('verification_submissions')
            .update({ status: 'purged' })
            .eq('id', doc.id)
          purgedCount += 1
        }

        // 2. Expire stale pending proposals past expires_at
        const { data: expiredProposals } = await admin
          .from('proposals')
          .update({ status: 'expired' })
          .in('status', ['awaiting_sender_guardian', 'sent', 'shortlisted'])
          .lte('expires_at', nowIso)
          .select('id')

        // 3. Clean up old rate-limit events older than 48 hours
        const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
        await admin.from('rate_limit_events').delete().lte('created_at', cutoff)

        return Response.json({
          ok: true,
          purgedVerificationDocs: purgedCount,
          expiredProposals: expiredProposals?.length ?? 0,
        })
      },
    },
  },
})
