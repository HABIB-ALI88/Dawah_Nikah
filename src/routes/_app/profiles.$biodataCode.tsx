import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Bookmark, Flag, HeartHandshake, Lock, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { FieldWrapper, Select, Textarea } from '@/components/ui/Input'
import {
  getProfileDetailByCodeFn,
  sendProposalFn,
  toggleShortlistFn,
} from '@/features/matching/server'
import { blockProfileFn, createSafetyReportFn } from '@/features/safety/server'
import { EDUCATION_LABELS, formatHeightCm, MARITAL_LABELS } from '@/lib/utils'

export const Route = createFileRoute('/_app/profiles/$biodataCode')({
  loader: ({ params }) => getProfileDetailByCodeFn({ data: { biodataCode: params.biodataCode } }),
  component: ProfileDetailPage,
})

function ProfileDetailPage() {
  const { auth } = Route.useRouteContext()
  const detail = Route.useLoaderData()
  const p = detail.profile

  const [shortlisted, setShortlisted] = useState(detail.isShortlisted)
  const [introNote, setIntroNote] = useState('')
  const [reportCategory, setReportCategory] = useState<
    'fake_profile' | 'underage_concern' | 'inappropriate_behavior' | 'contact_solicitation' | 'scam' | 'harassment' | 'other'
  >('fake_profile')
  const [reportDesc, setReportDesc] = useState('')
  const [showReport, setShowReport] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const handleSendProposal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth.ownProfile) {
      setError('You must create your own biodata before sending a Nikah proposal.')
      return
    }
    setError('')
    setSending(true)
    try {
      const res = await sendProposalFn({
        data: {
          senderProfileId: auth.ownProfile.id,
          receiverProfileId: p.id,
          introNote,
        },
      })
      setFeedback(`Proposal submitted! Status: ${res.status.replace('_', ' ')}`)
      setIntroNote('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send proposal')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono-code text-base font-bold text-[#102C4E]">
              {p.biodata_code}
            </span>
            <Badge tone="success">
              <ShieldCheck className="h-3.5 w-3.5" />
              {p.verification_tier.replace('_', ' ')}
            </Badge>
            {p.requires_guardian_approval && <Badge tone="brand">Guardian-Assisted</Badge>}
          </div>
          <p className="text-sm text-slate-600 capitalize">
            {p.gender}, {p.age} years • {MARITAL_LABELS[p.marital_status]?.en ?? p.marital_status} •{' '}
            {formatHeightCm(p.height_cm)}
          </p>
        </div>

        {!detail.isOwnerOrGuardian && (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={shortlisted ? 'secondary' : 'outline'}
              onClick={async () => {
                const res = await toggleShortlistFn({ data: { targetProfileId: p.id } })
                setShortlisted(res.shortlisted)
              }}
            >
              <Bookmark className="h-4 w-4" />
              {shortlisted ? 'Shortlisted' : 'Shortlist'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowReport((v) => !v)}
            >
              <Flag className="h-4 w-4" />
              Report
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={async () => {
                await blockProfileFn({ data: { targetProfileId: p.id } })
                setFeedback('Profile blocked. They will no longer appear in your searches.')
              }}
            >
              <ShieldAlert className="h-4 w-4" />
              Block
            </Button>
          </div>
        )}
      </div>

      {error && <Alert tone="danger">{error}</Alert>}
      {feedback && <Alert tone="success">{feedback}</Alert>}

      {/* Private Photos (Short-lived signed URLs) */}
      {detail.photos.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-base font-bold text-[#102C4E]">Private Photographs</h2>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            {detail.photos.map((ph) => (
              <div
                key={ph.id}
                className="relative h-56 overflow-hidden rounded-xl border border-slate-200 bg-[#EAF3FC] flex items-center justify-center"
              >
                {ph.url ? (
                  <img
                    src={ph.url}
                    alt="Biodata portrait"
                    className={`h-full w-full object-cover ${ph.isBlurred ? 'blur-md scale-105' : ''}`}
                  />
                ) : (
                  <div className="text-center p-4 text-xs text-slate-600 space-y-1">
                    <Lock className="mx-auto h-6 w-6 text-[#174A83]" />
                    <p>Photo hidden until mutual proposal unlock</p>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Report Modal / Inline Panel */}
      {showReport && (
        <Card className="border-red-200">
          <CardHeader>
            <h2 className="text-base font-bold text-red-800">Report Safety or Policy Violation</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <FieldWrapper label="Category">
              <Select
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value as typeof reportCategory)}
              >
                <option value="underage_concern">Underage Concern (Immediate Priority Hold)</option>
                <option value="fake_profile">Fake / Misleading Identity</option>
                <option value="contact_solicitation">Contact Bypass / Solicitation</option>
                <option value="scam">Financial Scam / Fee Request</option>
                <option value="inappropriate_behavior">Inappropriate Behavior</option>
                <option value="other">Other</option>
              </Select>
            </FieldWrapper>
            <FieldWrapper label="Details">
              <Textarea
                rows={3}
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
                placeholder="Provide specific details for moderation review..."
              />
            </FieldWrapper>
            <Button
              variant="danger"
              size="sm"
              onClick={async () => {
                try {
                  await createSafetyReportFn({
                    data: {
                      targetProfileId: p.id,
                      category: reportCategory,
                      description: reportDesc,
                    },
                  })
                  setShowReport(false)
                  setFeedback('Safety report submitted to moderation team.')
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Report failed')
                }
              }}
            >
              Submit Report
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Biodata Details */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-base font-bold text-[#102C4E]">Education, Profession & Location</h2>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-700">
            <p>
              <strong>Current Location:</strong>{' '}
              {(p.current_location as { district_en?: string; division_en?: string } | null)?.district_en},{' '}
              {(p.current_location as { division_en?: string } | null)?.division_en}
            </p>
            <p>
              <strong>Home Origin:</strong>{' '}
              {(p.origin_location as { district_en?: string } | null)?.district_en}
            </p>
            <p>
              <strong>Education:</strong> {EDUCATION_LABELS[p.education_level]?.en ?? p.education_level}
            </p>
            <p className="text-slate-600">{p.education_summary}</p>
            <p>
              <strong>Profession:</strong> {p.occupation_category}
            </p>
            <p className="text-slate-600">{p.occupation_summary}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-base font-bold text-[#102C4E]">Islamic Practice & Family</h2>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-700">
            <p>
              <strong>Salah:</strong>{' '}
              {(p.religious_practice as { prayerConsistency?: string })?.prayerConsistency?.replace('_', ' ')}
            </p>
            <p>
              <strong>Quran Reading:</strong>{' '}
              {(p.religious_practice as { quranReading?: string })?.quranReading}
            </p>
            <p>
              <strong>Islamic Attire:</strong>{' '}
              {(p.religious_practice as { islamicAttire?: string })?.islamicAttire}
            </p>
            <p>
              <strong>Family Overview:</strong> {p.family_overview}
            </p>
            <p>
              <strong>About:</strong> {p.about_me}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Unlocked Contact Card (if mutually accepted) */}
      {detail.unlockedContact ? (
        <Card className="border-emerald-300 bg-emerald-50/40">
          <CardHeader>
            <h2 className="text-base font-bold text-emerald-900">
              Unlocked Guardian & Family Contact Details
            </h2>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 text-sm text-emerald-950">
            <p>
              <strong>Guardian Name:</strong> {detail.unlockedContact.guardian_name} (
              {detail.unlockedContact.guardian_relationship})
            </p>
            <p className="font-mono-code">
              <strong>Guardian Phone:</strong> {detail.unlockedContact.guardian_phone_e164}
            </p>
          </CardContent>
        </Card>
      ) : (
        !detail.isOwnerOrGuardian && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-5 w-5 text-[#174A83]" />
                <h2 className="text-base font-bold text-[#102C4E]">Send Nikah Proposal</h2>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSendProposal} className="space-y-4">
                <FieldWrapper
                  label="Respectful Family Introduction Note"
                  hint="Do not include phone numbers, emails, or social handles."
                  required
                >
                  <Textarea
                    rows={3}
                    required
                    value={introNote}
                    onChange={(e) => setIntroNote(e.target.value)}
                    placeholder="Assalamu Alaikum, our family found your biodata compatible and would like to proceed with guardian involvement..."
                  />
                </FieldWrapper>
                <Button type="submit" loading={sending}>
                  Send Proposal
                </Button>
              </form>
            </CardContent>
          </Card>
        )
      )}
    </div>
  )
}
