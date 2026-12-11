import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { ShieldCheck, UserPlus, Users } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { FieldWrapper, Input, Select } from '@/components/ui/Input'
import {
  getGuardianWorkspaceFn,
  inviteGuardianFn,
  respondGuardianInviteFn,
  updateGuardianApprovalPreferenceFn,
} from '@/features/guardian/server'
import { RELATIONSHIP_LABELS } from '@/lib/utils'

export const Route = createFileRoute('/_app/guardian')({
  loader: () => getGuardianWorkspaceFn(),
  component: GuardianPortalPage,
})

function GuardianPortalPage() {
  const data = Route.useLoaderData()
  const [guardianEmail, setGuardianEmail] = useState('')
  const [relationship, setRelationship] = useState<
    | 'father'
    | 'mother'
    | 'brother'
    | 'sister'
    | 'paternal_uncle'
    | 'maternal_uncle'
    | 'other_wali'
  >('father')
  const [canEditProfile, setCanEditProfile] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!data.ownProfile) return
    setError('')
    setLoading(true)
    try {
      await inviteGuardianFn({
        data: {
          profileId: data.ownProfile.id,
          guardianEmail,
          relationship,
          canEditProfile,
          canApproveProposals: true,
          canViewUnlockedContacts: true,
        },
      })
      setMessage('Guardian invitation sent!')
      window.location.reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invitation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">Guardian (Wali) Portal</h1>
        <p className="text-sm text-slate-600">
          Invite family guardians to co-oversee your biodata and approve proposals, or manage linked wards.
        </p>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}
      {message && <Alert tone="success">{message}</Alert>}

      {/* For Candidates: Invite & Manage Guardians */}
      {data.ownProfile && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-[#174A83]" />
              <h2 className="text-lg font-bold text-[#102C4E]">
                My Guardians ({data.ownProfile.biodata_code})
              </h2>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked={data.ownProfile.requires_guardian_approval}
                onChange={async (e) => {
                  await updateGuardianApprovalPreferenceFn({
                    data: {
                      profileId: data.ownProfile!.id,
                      requiresGuardianApproval: e.target.checked,
                    },
                  })
                  setMessage('Guardian approval preference updated.')
                }}
              />
              Require Guardian Approval on Proposals
            </label>
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={handleInvite} className="grid gap-4 sm:grid-cols-4 items-end">
              <FieldWrapper label="Guardian Email" required>
                <Input
                  type="email"
                  required
                  value={guardianEmail}
                  onChange={(e) => setGuardianEmail(e.target.value)}
                  placeholder="father@example.com"
                />
              </FieldWrapper>
              <FieldWrapper label="Relationship" required>
                <Select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value as typeof relationship)}
                >
                  {Object.entries(RELATIONSHIP_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.en}
                    </option>
                  ))}
                </Select>
              </FieldWrapper>
              <label className="flex items-center gap-2 text-xs text-slate-700 pb-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canEditProfile}
                  onChange={(e) => setCanEditProfile(e.target.checked)}
                />
                Allow editing biodata
              </label>
              <Button type="submit" loading={loading}>
                Invite Guardian
              </Button>
            </form>

            {data.profileGuardians.length > 0 && (
              <div className="divide-y divide-slate-100 border-t border-slate-100 pt-3">
                {data.profileGuardians.map((g) => (
                  <div key={g.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-semibold text-[#102C4E]">{g.guardian_email}</p>
                      <p className="text-xs text-slate-500">
                        {RELATIONSHIP_LABELS[g.relationship]?.en ?? g.relationship}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={g.status === 'active' ? 'success' : 'warning'}>
                        {g.status}
                      </Badge>
                      {g.status !== 'revoked' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={async () => {
                            await respondGuardianInviteFn({
                              data: { linkId: g.id, decision: 'revoke' },
                            })
                            window.location.reload()
                          }}
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Incoming Guardian Invites */}
      {data.incomingInvites.filter((i) => i.status === 'pending_acceptance').length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-bold text-[#102C4E]">Pending Guardian Invitations</h2>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100">
            {data.incomingInvites
              .filter((i) => i.status === 'pending_acceptance')
              .map((invite) => (
                <div key={invite.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-[#102C4E]">
                      Role: {RELATIONSHIP_LABELS[invite.relationship]?.en ?? invite.relationship}
                    </p>
                    <p className="text-xs text-slate-500">
                      Proposal approval: {invite.can_approve_proposals ? 'Yes' : 'No'} • Profile edit:{' '}
                      {invite.can_edit_profile ? 'Yes' : 'No'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={async () => {
                        await respondGuardianInviteFn({
                          data: { linkId: invite.id, decision: 'accept' },
                        })
                        window.location.reload()
                      }}
                    >
                      Accept Guardianship
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        await respondGuardianInviteFn({
                          data: { linkId: invite.id, decision: 'revoke' },
                        })
                        window.location.reload()
                      }}
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      )}

      {/* Linked Wards */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#174A83]" />
            <h2 className="text-lg font-bold text-[#102C4E]">Managed Wards</h2>
          </div>
          <Link to="/onboarding">
            <Button size="sm" variant="outline">
              Register Ward Biodata
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {data.wards.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No active wards linked yet. Accept an invitation from your family member or register a ward biodata.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {data.wards.map((w) => (
                <div key={w.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-sm font-bold text-[#102C4E]">
                      {w.biodata_code}
                    </span>
                    <Badge tone="brand">
                      <ShieldCheck className="h-3 w-3" />
                      {w.visibility_status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 capitalize">
                    {w.gender} • {w.education_level.replace('_', ' ')} • {w.occupation_category}
                  </p>
                  <div className="flex gap-2 pt-2">
                    <Link to="/proposals">
                      <Button size="sm">Review Proposals</Button>
                    </Link>
                    <Link to="/profiles/$biodataCode" params={{ biodataCode: w.biodata_code }}>
                      <Button size="sm" variant="outline">
                        View Biodata
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
