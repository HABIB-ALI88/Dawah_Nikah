import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { getVerificationQueueFn, reviewVerificationFn } from '@/features/moderation/server'

export const Route = createFileRoute('/_admin/admin/verifications')({
  loader: () => getVerificationQueueFn(),
  component: AdminVerificationsPage,
})

function AdminVerificationsPage() {
  const queue = Route.useLoaderData()
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const handleDecision = async (submissionId: string, decision: 'approved' | 'rejected') => {
    const reason = (reasons[submissionId] ?? '').trim() || (decision === 'approved' ? 'DOB and identity verified' : '')
    if (reason.length < 3) {
      setError('Please enter a clear rejection/review reason.')
      return
    }
    setError('')
    try {
      await reviewVerificationFn({ data: { submissionId, decision, reason } })
      setFeedback(`Submission ${decision}.`)
      window.location.reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Review failed')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">Identity Verification Queue</h1>
        <p className="text-sm text-slate-600">
          Cross-check claimed DOB against official ID to enforce 21+ Groom / 18+ Bride compliance. Signed URLs expire in 120 seconds.
        </p>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}
      {feedback && <Alert tone="success">{feedback}</Alert>}

      {queue.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-slate-500">
            No pending identity verification submissions.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {queue.map((item) => {
            const acc = item.account as { email?: string; role?: string } | null
            return (
              <Card key={item.id as string}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#102C4E]">{acc?.email ?? 'Account'}</p>
                    <p className="font-mono-code text-xs text-slate-500">
                      Type: {String(item.verification_type)} • Claimed DOB: {String(item.claimed_dob)}
                    </p>
                  </div>
                  <Badge tone="warning">{String(item.status)}</Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    {item.frontUrl && (
                      <a
                        href={item.frontUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-[#174A83]/30 bg-[#EAF3FC] px-3 py-2 text-xs font-semibold text-[#102C4E]"
                      >
                        Open Front Document (120s URL)
                      </a>
                    )}
                    {item.backUrl && (
                      <a
                        href={item.backUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-[#174A83]/30 bg-[#EAF3FC] px-3 py-2 text-xs font-semibold text-[#102C4E]"
                      >
                        Open Back Document
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Input
                      className="max-w-md"
                      placeholder="Review note or rejection reason..."
                      value={reasons[item.id as string] ?? ''}
                      onChange={(e) =>
                        setReasons((prev) => ({ ...prev, [item.id as string]: e.target.value }))
                      }
                    />
                    <Button
                      size="sm"
                      onClick={() => handleDecision(item.id as string, 'approved')}
                    >
                      Approve Identity
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDecision(item.id as string, 'rejected')}
                    >
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
