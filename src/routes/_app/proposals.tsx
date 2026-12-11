import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Check, Lock, Phone, ShieldCheck, X } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import {
  getMyProposalsWorkspaceFn,
  respondProposalFn,
  updateContactConsentFn,
} from '@/features/matching/server'

export const Route = createFileRoute('/_app/proposals')({
  loader: () => getMyProposalsWorkspaceFn(),
  component: ProposalsPage,
})

interface PopulatedProposal {
  id: string
  status: string
  sender_guardian_status: string
  receiver_guardian_status: string
  intro_note: string
  created_at: string
  sender_profile: {
    id: string
    biodata_code: string
    owner_account_id: string | null
    primary_guardian_account_id: string | null
  }
  receiver_profile: {
    id: string
    biodata_code: string
    owner_account_id: string | null
    primary_guardian_account_id: string | null
  }
  contact_unlock: Array<{
    share_guardian_contact_only: boolean
    revoked_at: string | null
  }> | null
}

function ProposalsPage() {
  const data = Route.useLoaderData()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const proposals = data.proposals as unknown as PopulatedProposal[]
  const contactsByProfile = new Map(
    data.unlockedContacts.map((c) => [c.profile_id as string, c]),
  )

  const handleAction = async (
    proposalId: string,
    action:
      | 'guardian_approve_sender'
      | 'guardian_reject_sender'
      | 'guardian_approve_receiver'
      | 'guardian_reject_receiver'
      | 'accept'
      | 'decline'
      | 'withdraw',
  ) => {
    setError('')
    try {
      const res = await respondProposalFn({ data: { proposalId, action } })
      setMessage(`Proposal updated to ${res.status}.`)
      window.location.reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">Nikah Proposals & Contact Consent</h1>
        <p className="text-sm text-slate-600">
          Track incoming, sent, guardian-pending, and mutually unlocked proposals.
        </p>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}
      {message && <Alert tone="success">{message}</Alert>}

      {proposals.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="text-sm text-slate-600">No proposals yet.</p>
            <Link to="/browse">
              <Button size="sm">Browse Verified Profiles</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {proposals.map((pr) => {
            const isSender =
              pr.sender_profile?.owner_account_id === data.currentUserId ||
              pr.sender_profile?.primary_guardian_account_id === data.currentUserId
            const isReceiver =
              pr.receiver_profile?.owner_account_id === data.currentUserId ||
              pr.receiver_profile?.primary_guardian_account_id === data.currentUserId

            const counterpart = isSender ? pr.receiver_profile : pr.sender_profile
            const unlocked = counterpart ? contactsByProfile.get(counterpart.id) : undefined
            const unlockRecord = pr.contact_unlock?.[0]

            return (
              <Card key={pr.id}>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase text-slate-500">
                          {isSender ? 'Sent To' : 'Received From'}
                        </span>
                        <Link
                          to="/profiles/$biodataCode"
                          params={{ biodataCode: counterpart?.biodata_code ?? '' }}
                          className="font-mono-code text-sm font-bold text-[#174A83] hover:underline"
                        >
                          {counterpart?.biodata_code}
                        </Link>
                      </div>
                      <p className="text-xs text-slate-500">
                        Sender Guardian: {pr.sender_guardian_status} • Receiver Guardian:{' '}
                        {pr.receiver_guardian_status}
                      </p>
                    </div>
                    <Badge
                      tone={
                        pr.status === 'accepted'
                          ? 'success'
                          : pr.status === 'declined' || pr.status === 'withdrawn'
                            ? 'danger'
                            : 'brand'
                      }
                    >
                      {pr.status.replace('_', ' ')}
                    </Badge>
                  </div>

                  <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                    “{pr.intro_note}”
                  </p>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2">
                    {pr.status === 'awaiting_sender_guardian' &&
                      pr.sender_profile?.primary_guardian_account_id === data.currentUserId && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleAction(pr.id, 'guardian_approve_sender')}
                          >
                            <ShieldCheck className="h-4 w-4" />
                            Approve & Send Proposal
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleAction(pr.id, 'guardian_reject_sender')}
                          >
                            Reject
                          </Button>
                        </>
                      )}

                    {isReceiver && (pr.status === 'sent' || pr.status === 'shortlisted') && (
                      <>
                        <Button size="sm" onClick={() => handleAction(pr.id, 'accept')}>
                          <Check className="h-4 w-4" />
                          Accept Proposal
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleAction(pr.id, 'decline')}
                        >
                          <X className="h-4 w-4" />
                          Decline
                        </Button>
                      </>
                    )}

                    {isSender &&
                      (pr.status === 'sent' || pr.status === 'awaiting_sender_guardian') && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAction(pr.id, 'withdraw')}
                        >
                          Withdraw
                        </Button>
                      )}
                  </div>

                  {/* Contact Unlock Section */}
                  {pr.status === 'accepted' && unlocked && !unlockRecord?.revoked_at && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-900">
                          <Phone className="h-4 w-4" />
                          Unlocked Guardian Contact
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={async () => {
                            await updateContactConsentFn({
                              data: { proposalId: pr.id, revoke: true },
                            })
                            window.location.reload()
                          }}
                        >
                          <Lock className="h-3.5 w-3.5" />
                          Revoke Access
                        </Button>
                      </div>
                      <p className="text-sm text-emerald-950">
                        <strong>Guardian:</strong> {String(unlocked.guardian_name)} (
                        {String(unlocked.guardian_relationship)}) —{' '}
                        <span className="font-mono-code font-semibold">
                          {String(unlocked.guardian_phone_e164)}
                        </span>
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
