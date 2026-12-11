import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { FileCheck2, ShieldAlert, Upload } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { FieldWrapper, Input, Select, Textarea } from '@/components/ui/Input'
import { requestAccountDeletionFn, updateAccountPreferencesFn } from '@/features/auth/server'
import {
  getMyVerificationsFn,
  submitVerificationFn,
  uploadVerificationDocFn,
} from '@/features/verification/server'
import { useLanguage } from '@/lib/i18n/context'

export const Route = createFileRoute('/_app/settings/verification')({
  loader: () => getMyVerificationsFn(),
  component: VerificationSettingsPage,
})

function VerificationSettingsPage() {
  const { auth } = Route.useRouteContext()
  const data = Route.useLoaderData()
  const { lang, setLang } = useLanguage()

  const [verificationType, setVerificationType] = useState<
    'nid' | 'birth_certificate' | 'passport' | 'guardian_attestation'
  >('nid')
  const [gender, setGender] = useState<'groom' | 'bride'>(auth.ownProfile?.gender ?? 'groom')
  const [claimedDob, setClaimedDob] = useState('1998-01-01')
  const [docId, setDocId] = useState('')
  const [frontPath, setFrontPath] = useState('')
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [deleteReason, setDeleteReason] = useState('')

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const mimeType = file.type as 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf'
      const reader = new FileReader()
      const base64Data = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('File read failed'))
        reader.readAsDataURL(file)
      })
      const res = await uploadVerificationDocFn({
        data: { base64Data, mimeType, slot: 'front' },
      })
      setFrontPath(res.storagePath)
      setMessage('Document uploaded securely to private verification storage.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!frontPath) {
      setError('Please upload your verification document first.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await submitVerificationFn({
        data: {
          profileId: auth.ownProfile?.id ?? null,
          verificationType,
          claimedDob,
          gender,
          documentIdentifier: docId,
          documentFrontPath: frontPath,
        },
      })
      setMessage('Verification submitted for moderator review!')
      window.location.reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">
          Identity Verification & Account Settings
        </h1>
        <p className="text-sm text-slate-600">
          Documents are strictly private, used solely to confirm identity and legal marriage age (Groom 21+, Bride 18+), and auto-purged 7 days after review.
        </p>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}
      {message && <Alert tone="success">{message}</Alert>}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-[#174A83]" />
            <h2 className="text-lg font-bold text-[#102C4E]">Submit Identity Verification</h2>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <FieldWrapper label="Document Type" required>
                <Select
                  value={verificationType}
                  onChange={(e) =>
                    setVerificationType(
                      e.target.value as
                        | 'nid'
                        | 'birth_certificate'
                        | 'passport'
                        | 'guardian_attestation',
                    )
                  }
                >
                  <option value="nid">Bangladesh National ID (NID)</option>
                  <option value="passport">Bangladesh Passport</option>
                  <option value="birth_certificate">Digital Birth Certificate</option>
                  <option value="guardian_attestation">Guardian Attestation</option>
                </Select>
              </FieldWrapper>

              <FieldWrapper label="Applicant Gender" required>
                <Select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'groom' | 'bride')}
                >
                  <option value="groom">Groom (21+ required)</option>
                  <option value="bride">Bride (18+ required)</option>
                </Select>
              </FieldWrapper>

              <FieldWrapper label="Date of Birth on Document" required>
                <Input
                  type="date"
                  required
                  value={claimedDob}
                  onChange={(e) => setClaimedDob(e.target.value)}
                />
              </FieldWrapper>

              <FieldWrapper
                label="NID / Document Number"
                hint="Hashed with HMAC-SHA256; never stored in plaintext"
                required
              >
                <Input
                  required
                  value={docId}
                  onChange={(e) => setDocId(e.target.value)}
                  placeholder="Enter ID number"
                />
              </FieldWrapper>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#174A83]/30 bg-[#EAF3FC] px-4 py-2 text-sm font-semibold text-[#102C4E]">
                <Upload className="h-4 w-4" />
                <span>{uploading ? 'Uploading...' : 'Upload Document (JPEG/PNG/PDF)'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
              {frontPath && (
                <Badge tone="success">Document attached securely</Badge>
              )}
            </div>

            <Button type="submit" loading={submitting}>
              Submit for Moderator Review
            </Button>
          </form>

          {data.submissions.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <h3 className="text-sm font-bold text-[#102C4E]">Submission History</h3>
              <div className="divide-y divide-slate-100">
                {data.submissions.map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <span className="font-medium capitalize">
                        {String(sub.verification_type).replace('_', ' ')}
                      </span>
                      <span className="ml-2 font-mono-code text-xs text-slate-500">
                        DOB: {String(sub.claimed_dob)}
                      </span>
                      {sub.rejection_reason && (
                        <p className="text-xs text-red-700 mt-0.5">
                          Reason: {String(sub.rejection_reason)}
                        </p>
                      )}
                    </div>
                    <Badge
                      tone={
                        sub.status === 'approved'
                          ? 'success'
                          : sub.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {String(sub.status)}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preferences & Account Deletion */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-base font-bold text-[#102C4E]">Language Preference</h2>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            <Button
              size="sm"
              variant={lang === 'en' ? 'primary' : 'outline'}
              onClick={async () => {
                setLang('en')
                await updateAccountPreferencesFn({ data: { preferredLanguage: 'en' } })
              }}
            >
              English
            </Button>
            <Button
              size="sm"
              variant={lang === 'bn' ? 'primary' : 'outline'}
              onClick={async () => {
                setLang('bn')
                await updateAccountPreferencesFn({ data: { preferredLanguage: 'bn' } })
              }}
            >
              বাংলা (Bengali)
            </Button>
          </CardContent>
        </Card>

        <Card className="border-red-200">
          <CardHeader>
            <div className="flex items-center gap-2 text-red-700">
              <ShieldAlert className="h-4 w-4" />
              <h2 className="text-base font-bold">Request Account Deletion</h2>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              rows={2}
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Reason for closing/deleting account (e.g. Nikah completed)..."
            />
            <Button
              variant="danger"
              size="sm"
              onClick={async () => {
                if (deleteReason.trim().length < 5) {
                  setError('Please enter a short reason before requesting deletion.')
                  return
                }
                await requestAccountDeletionFn({ data: { reason: deleteReason } })
                setMessage('Your profile has been paused and your deletion request is logged.')
              }}
            >
              Submit Deletion Request
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
