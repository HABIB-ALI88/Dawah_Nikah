import { useState } from 'react'
import { CheckCircle2, Lock, Trash2, Upload } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { FieldWrapper, Input, Select, Textarea } from '@/components/ui/Input'
import {
  deleteProfilePhotoFn,
  submitProfileForReviewFn,
  updateProfileVisibilityFn,
  uploadProfilePhotoFn,
  upsertMyBiodataFn,
  upsertPrivateDetailsFn,
} from '@/features/profiles/server'
import type {
  BdLocation,
  EducationLevel,
  Gender,
  MaritalStatus,
  ProfilePrivateDetails,
  ProfileRecord,
} from '@/lib/types/database'
import { EDUCATION_LABELS, MARITAL_LABELS } from '@/lib/utils'

interface BiodataEditorProps {
  locations: BdLocation[]
  initialProfile: ProfileRecord | null
  initialPrivateDetails: ProfilePrivateDetails | null
  initialPhotos: Array<{
    id: string
    is_primary: boolean
    visibility_rule: string
    moderation_status: string
    rejection_reason: string | null
    preview_url: string | null
  }>
  defaultProfileFor?: 'self' | 'ward'
}

export function BiodataEditor({
  locations,
  initialProfile,
  initialPrivateDetails,
  initialPhotos,
  defaultProfileFor = 'self',
}: BiodataEditorProps) {
  const [profile, setProfile] = useState<ProfileRecord | null>(initialProfile)
  const [photos, setPhotos] = useState(initialPhotos)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [savingBiodata, setSavingBiodata] = useState(false)
  const [savingPrivate, setSavingPrivate] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)

  // Public-safe biodata fields
  const [profileFor, setProfileFor] = useState<'self' | 'ward'>(
    initialProfile?.profile_for ?? defaultProfileFor,
  )
  const [gender, setGender] = useState<Gender>(initialProfile?.gender ?? 'groom')
  const [dateOfBirth, setDateOfBirth] = useState(initialProfile?.date_of_birth ?? '1998-01-01')
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatus>(
    initialProfile?.marital_status ?? 'never_married',
  )
  const [heightCm, setHeightCm] = useState(String(initialProfile?.height_cm ?? '170'))
  const [originLocationId, setOriginLocationId] = useState(
    String(initialProfile?.origin_location_id ?? locations[0]?.id ?? 1),
  )
  const [currentLocationId, setCurrentLocationId] = useState(
    String(initialProfile?.current_location_id ?? locations[0]?.id ?? 1),
  )
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    initialProfile?.education_level ?? 'bachelors',
  )
  const [educationSummary, setEducationSummary] = useState(initialProfile?.education_summary ?? '')
  const [occupationCategory, setOccupationCategory] = useState(
    initialProfile?.occupation_category ?? '',
  )
  const [occupationSummary, setOccupationSummary] = useState(
    initialProfile?.occupation_summary ?? '',
  )
  const [prayerConsistency, setPrayerConsistency] = useState<
    'five_daily' | 'most_prayers' | 'improving'
  >(initialProfile?.religious_practice?.prayerConsistency ?? 'five_daily')
  const [quranReading, setQuranReading] = useState<'daily' | 'regularly' | 'learning'>(
    initialProfile?.religious_practice?.quranReading ?? 'regularly',
  )
  const [islamicAttire, setIslamicAttire] = useState(
    initialProfile?.religious_practice?.islamicAttire ?? '',
  )
  const [familyOverview, setFamilyOverview] = useState(initialProfile?.family_overview ?? '')
  const [aboutMe, setAboutMe] = useState(initialProfile?.about_me ?? '')
  const [minAge, setMinAge] = useState(
    String(initialProfile?.partner_preferences?.minAge ?? 20),
  )
  const [maxAge, setMaxAge] = useState(
    String(initialProfile?.partner_preferences?.maxAge ?? 35),
  )
  const [religiousExpectations, setReligiousExpectations] = useState(
    initialProfile?.partner_preferences?.religiousExpectations ?? '',
  )
  const [requiresGuardianApproval, setRequiresGuardianApproval] = useState(
    initialProfile?.requires_guardian_approval ?? true,
  )

  // Private Vault (PII) fields
  const [fullLegalName, setFullLegalName] = useState(
    initialPrivateDetails?.full_legal_name ?? '',
  )
  const [personalPhone, setPersonalPhone] = useState(
    initialPrivateDetails?.personal_phone_e164 ?? '',
  )
  const [whatsappPhone, setWhatsappPhone] = useState(
    initialPrivateDetails?.whatsapp_e164 ?? '',
  )
  const [guardianName, setGuardianName] = useState(
    initialPrivateDetails?.guardian_name ?? '',
  )
  const [guardianRelationship, setGuardianRelationship] = useState(
    initialPrivateDetails?.guardian_relationship ?? 'Father',
  )
  const [guardianPhone, setGuardianPhone] = useState(
    initialPrivateDetails?.guardian_phone_e164 ?? '',
  )
  const [currentAddressDetail, setCurrentAddressDetail] = useState(
    initialPrivateDetails?.current_address_detail ?? '',
  )
  const [visibilityRule, setVisibilityRule] = useState<
    'hidden_until_unlock' | 'blurred_until_unlock' | 'visible_to_verified'
  >('blurred_until_unlock')

  const handleSaveBiodata = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setSavingBiodata(true)
    try {
      const saved = await upsertMyBiodataFn({
        data: {
          profileId: profile?.id,
          payload: {
            profileFor,
            gender,
            dateOfBirth,
            maritalStatus,
            heightCm: heightCm ? Number(heightCm) : null,
            originLocationId: Number(originLocationId),
            currentLocationId: Number(currentLocationId),
            educationLevel,
            educationSummary,
            occupationCategory,
            occupationSummary,
            religiousPractice: {
              prayerConsistency,
              quranReading,
              islamicAttire,
            },
            familyOverview,
            aboutMe,
            partnerPreferences: {
              minAge: Number(minAge),
              maxAge: Number(maxAge),
              preferredDivisions: ['Dhaka'],
              maritalStatusAccepted: ['never_married'],
              religiousExpectations,
            },
            requiresGuardianApproval,
          },
        },
      })
      setProfile(saved)
      setMessage('Public-safe biodata saved successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save biodata')
    } finally {
      setSavingBiodata(false)
    }
  }

  const handleSavePrivate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) {
      setError('Please save your biodata step first.')
      return
    }
    setError('')
    setMessage('')
    setSavingPrivate(true)
    try {
      await upsertPrivateDetailsFn({
        data: {
          profileId: profile.id,
          details: {
            fullLegalName,
            personalPhoneE164: personalPhone,
            whatsappE164: whatsappPhone,
            guardianName,
            guardianRelationship,
            guardianPhoneE164: guardianPhone,
            currentAddressDetail,
          },
        },
      })
      setMessage('Private contact vault updated securely.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save private details')
    } finally {
      setSavingPrivate(false)
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !profile) return
    setError('')
    setUploadingPhoto(true)
    try {
      const reader = new FileReader()
      const base64Data = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('Could not read file'))
        reader.readAsDataURL(file)
      })

      await uploadProfilePhotoFn({
        data: {
          profileId: profile.id,
          base64Data,
          visibilityRule,
          isPrimary: photos.length === 0,
        },
      })
      setMessage('Photo processed (EXIF stripped, blurred variant generated) and queued for moderation.')
      window.location.reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleSubmitReview = async () => {
    if (!profile) return
    setError('')
    try {
      await submitProfileForReviewFn({ data: { profileId: profile.id } })
      setMessage('Biodata submitted for moderation approval!')
      setProfile({ ...profile, visibility_status: 'pending_review' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    }
  }

  const handleVisibilityAction = async (action: 'pause' | 'resume' | 'married_closed') => {
    if (!profile) return
    setError('')
    try {
      const res = await updateProfileVisibilityFn({
        data: { profileId: profile.id, action },
      })
      setProfile({ ...profile, visibility_status: res.visibilityStatus as ProfileRecord['visibility_status'] })
      setMessage(`Profile status updated to ${res.visibilityStatus}.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update visibility')
    }
  }

  return (
    <div className="space-y-6">
      {profile && (
        <Card className="border-[#174A83]/20 bg-white">
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-sm font-bold text-[#102C4E]">
                  {profile.biodata_code}
                </span>
                <Badge tone="brand">{profile.visibility_status.replace('_', ' ')}</Badge>
                <Badge tone="success">{profile.verification_tier.replace('_', ' ')}</Badge>
              </div>
              <p className="text-xs text-slate-600">
                Completion: <strong>{profile.completion_percentage}%</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.visibility_status === 'draft' ||
              profile.visibility_status === 'changes_requested' ? (
                <Button size="sm" onClick={handleSubmitReview}>
                  <CheckCircle2 className="h-4 w-4" />
                  Submit for Approval
                </Button>
              ) : null}
              {profile.visibility_status === 'published' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleVisibilityAction('pause')}
                >
                  Pause Biodata
                </Button>
              )}
              {profile.visibility_status === 'paused' && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleVisibilityAction('resume')}
                >
                  Resume Biodata
                </Button>
              )}
              {profile.visibility_status !== 'married_closed' && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleVisibilityAction('married_closed')}
                >
                  Mark Married & Close
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {error && <Alert tone="danger">{error}</Alert>}
      {message && <Alert tone="success">{message}</Alert>}

      {/* Section 1: Public-Safe Biodata */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-bold text-[#102C4E]">
            1. Matrimonial Biodata (Public-Safe Fields)
          </h2>
          <p className="text-xs text-slate-500">
            Do not include phone numbers, emails, or social links here—those belong exclusively in the Private Contact Vault below.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveBiodata} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <FieldWrapper label="Profile For" required>
                <Select
                  value={profileFor}
                  onChange={(e) => setProfileFor(e.target.value as 'self' | 'ward')}
                >
                  <option value="self">Myself</option>
                  <option value="ward">Ward / Family Member</option>
                </Select>
              </FieldWrapper>

              <FieldWrapper label="Gender" required>
                <Select value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
                  <option value="groom">Groom (21+ yrs)</option>
                  <option value="bride">Bride (18+ yrs)</option>
                </Select>
              </FieldWrapper>

              <FieldWrapper label="Date of Birth" hint="Never shown publicly; only age displays" required>
                <Input
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </FieldWrapper>

              <FieldWrapper label="Marital Status" required>
                <Select
                  value={maritalStatus}
                  onChange={(e) => setMaritalStatus(e.target.value as MaritalStatus)}
                >
                  {Object.entries(MARITAL_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.en}
                    </option>
                  ))}
                </Select>
              </FieldWrapper>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FieldWrapper label="Height (cm)" required>
                <Input
                  type="number"
                  min={120}
                  max={230}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                />
              </FieldWrapper>

              <FieldWrapper label="Home / Origin Location (Bangladesh)" required>
                <Select
                  value={originLocationId}
                  onChange={(e) => setOriginLocationId(e.target.value)}
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.division_en} — {loc.district_en}
                      {loc.upazila_en ? ` (${loc.upazila_en})` : ''}
                    </option>
                  ))}
                </Select>
              </FieldWrapper>

              <FieldWrapper label="Current Residence (Bangladesh)" required>
                <Select
                  value={currentLocationId}
                  onChange={(e) => setCurrentLocationId(e.target.value)}
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.division_en} — {loc.district_en}
                      {loc.upazila_en ? ` (${loc.upazila_en})` : ''}
                    </option>
                  ))}
                </Select>
              </FieldWrapper>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FieldWrapper label="Highest Education Level" required>
                <Select
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                >
                  {Object.entries(EDUCATION_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.en}
                    </option>
                  ))}
                </Select>
              </FieldWrapper>

              <FieldWrapper label="Occupation Category" required>
                <Input
                  required
                  value={occupationCategory}
                  onChange={(e) => setOccupationCategory(e.target.value)}
                  placeholder="e.g. Software Engineer, Teacher, Doctor, Business"
                />
              </FieldWrapper>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FieldWrapper label="Education Summary" required>
                <Textarea
                  rows={3}
                  required
                  value={educationSummary}
                  onChange={(e) => setEducationSummary(e.target.value)}
                  placeholder="Degree, general institution type, Islamic studies..."
                />
              </FieldWrapper>

              <FieldWrapper label="Occupation Summary" required>
                <Textarea
                  rows={3}
                  required
                  value={occupationSummary}
                  onChange={(e) => setOccupationSummary(e.target.value)}
                  placeholder="Role overview without naming exact private contact numbers..."
                />
              </FieldWrapper>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FieldWrapper label="Daily Salah Practice" required>
                <Select
                  value={prayerConsistency}
                  onChange={(e) =>
                    setPrayerConsistency(
                      e.target.value as 'five_daily' | 'most_prayers' | 'improving',
                    )
                  }
                >
                  <option value="five_daily">5 Daily Prayers Consistently</option>
                  <option value="most_prayers">Most Prayers Daily</option>
                  <option value="improving">Striving to Improve</option>
                </Select>
              </FieldWrapper>

              <FieldWrapper label="Quran Recitation" required>
                <Select
                  value={quranReading}
                  onChange={(e) =>
                    setQuranReading(e.target.value as 'daily' | 'regularly' | 'learning')
                  }
                >
                  <option value="daily">Daily</option>
                  <option value="regularly">Regularly</option>
                  <option value="learning">Learning Tajweed</option>
                </Select>
              </FieldWrapper>

              <FieldWrapper label="Islamic Attire / Modesty" required>
                <Input
                  required
                  value={islamicAttire}
                  onChange={(e) => setIslamicAttire(e.target.value)}
                  placeholder="e.g. Beard & Sunnah attire / Hijab / Niqab"
                />
              </FieldWrapper>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FieldWrapper label="Family Overview (Non-Identifying)" required>
                <Textarea
                  rows={3}
                  required
                  value={familyOverview}
                  onChange={(e) => setFamilyOverview(e.target.value)}
                  placeholder="Father/mother background, siblings count, religious family values..."
                />
              </FieldWrapper>

              <FieldWrapper label="About Candidate & Nikah Expectations" required>
                <Textarea
                  rows={3}
                  required
                  value={aboutMe}
                  onChange={(e) => setAboutMe(e.target.value)}
                  placeholder="Character, lifestyle, deen goals..."
                />
              </FieldWrapper>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FieldWrapper label="Preferred Partner Min Age" required>
                <Input
                  type="number"
                  min={18}
                  max={70}
                  value={minAge}
                  onChange={(e) => setMinAge(e.target.value)}
                />
              </FieldWrapper>
              <FieldWrapper label="Preferred Partner Max Age" required>
                <Input
                  type="number"
                  min={18}
                  max={75}
                  value={maxAge}
                  onChange={(e) => setMaxAge(e.target.value)}
                />
              </FieldWrapper>
              <FieldWrapper label="Guardian Approval Workflow">
                <label className="mt-2 flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requiresGuardianApproval}
                    onChange={(e) => setRequiresGuardianApproval(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#174A83]"
                  />
                  <span>Require Guardian (Wali) approval for proposals</span>
                </label>
              </FieldWrapper>
            </div>

            <FieldWrapper label="Partner Expectations" required>
              <Textarea
                rows={2}
                required
                value={religiousExpectations}
                onChange={(e) => setReligiousExpectations(e.target.value)}
                placeholder="Expectations regarding deen, character, location, and family..."
              />
            </FieldWrapper>

            <Button type="submit" loading={savingBiodata}>
              Save Biodata
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Section 2: Segregated Private Contact Vault */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#174A83]" />
            <h2 className="text-lg font-bold text-[#102C4E]">
              2. Private Contact Vault (Locked by RLS)
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Revealed ONLY after mutual proposal acceptance and guardian consent. Bangladeshi numbers (+8801XXXXXXXXX or 01XXXXXXXXX) required.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSavePrivate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <FieldWrapper label="Full Legal Name" required>
                <Input
                  required
                  value={fullLegalName}
                  onChange={(e) => setFullLegalName(e.target.value)}
                />
              </FieldWrapper>
              <FieldWrapper label="Candidate BD Phone" required>
                <Input
                  required
                  value={personalPhone}
                  onChange={(e) => setPersonalPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                />
              </FieldWrapper>
              <FieldWrapper label="WhatsApp (Optional)">
                <Input
                  value={whatsappPhone}
                  onChange={(e) => setWhatsappPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                />
              </FieldWrapper>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FieldWrapper label="Guardian / Wali Name" required>
                <Input
                  required
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                />
              </FieldWrapper>
              <FieldWrapper label="Guardian Relationship" required>
                <Input
                  required
                  value={guardianRelationship}
                  onChange={(e) => setGuardianRelationship(e.target.value)}
                  placeholder="Father / Elder Brother"
                />
              </FieldWrapper>
              <FieldWrapper label="Guardian BD Phone" required>
                <Input
                  required
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  placeholder="018XXXXXXXX"
                />
              </FieldWrapper>
            </div>

            <FieldWrapper label="Detailed Current Address (Private)" required>
              <Input
                required
                value={currentAddressDetail}
                onChange={(e) => setCurrentAddressDetail(e.target.value)}
                placeholder="House/Road/Area in Bangladesh"
              />
            </FieldWrapper>

            <Button type="submit" variant="secondary" loading={savingPrivate} disabled={!profile}>
              Save Private Contact Vault
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Section 3: Private Photo Manager */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-bold text-[#102C4E]">
            3. Private Profile Photos (Zero Public URLs)
          </h2>
          <p className="text-xs text-slate-500">
            EXIF GPS/device data is automatically removed. Photos require moderator approval and are served only via short-lived signed URLs.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-64">
              <FieldWrapper label="Default Photo Visibility">
                <Select
                  value={visibilityRule}
                  onChange={(e) =>
                    setVisibilityRule(
                      e.target.value as
                        | 'hidden_until_unlock'
                        | 'blurred_until_unlock'
                        | 'visible_to_verified',
                    )
                  }
                >
                  <option value="blurred_until_unlock">Blurred Until Mutual Unlock</option>
                  <option value="hidden_until_unlock">Completely Hidden Until Unlock</option>
                  <option value="visible_to_verified">Visible to Verified Members</option>
                </Select>
              </FieldWrapper>
            </div>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#174A83] px-4 py-2 text-sm font-medium text-white hover:bg-[#2867A8]">
              <Upload className="h-4 w-4" />
              <span>{uploadingPhoto ? 'Processing...' : 'Upload Private Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={!profile || uploadingPhoto}
                onChange={handlePhotoUpload}
              />
            </label>
          </div>

          {photos.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-3">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50"
                >
                  {photo.preview_url && (
                    <img
                      src={photo.preview_url}
                      alt="Private upload"
                      className="h-40 w-full rounded-lg object-cover"
                    />
                  )}
                  <div className="flex items-center justify-between text-xs">
                    <Badge tone={photo.moderation_status === 'approved' ? 'success' : 'warning'}>
                      {photo.moderation_status}
                    </Badge>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteProfilePhotoFn({ data: { photoId: photo.id } })
                        setPhotos((prev) => prev.filter((p) => p.id !== photo.id))
                      }}
                      className="text-red-600 hover:text-red-800 cursor-pointer"
                      aria-label="Delete photo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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
