export type AccountRole = 'candidate' | 'guardian' | 'moderator' | 'super_admin'

export type AccountStatus =
  | 'onboarding'
  | 'pending_verification'
  | 'active'
  | 'suspended'
  | 'banned'
  | 'deactivated'
  | 'deletion_requested'

export type LanguageCode = 'en' | 'bn'

export type Gender = 'groom' | 'bride'

export type MaritalStatus = 'never_married' | 'divorced' | 'widowed'

export type EducationLevel =
  | 'ssc'
  | 'hsc'
  | 'bachelors'
  | 'masters'
  | 'doctorate'
  | 'madrasa_alia'
  | 'madrasa_qawmi'
  | 'diploma'
  | 'other'

export type ProfileVisibilityStatus =
  | 'draft'
  | 'pending_review'
  | 'published'
  | 'changes_requested'
  | 'paused'
  | 'rejected'
  | 'suspended_review'
  | 'married_closed'

export type VerificationTier =
  | 'unverified'
  | 'email_verified'
  | 'id_verified'
  | 'guardian_verified'

export interface ReligiousPractice {
  prayerConsistency: 'five_daily' | 'most_prayers' | 'improving'
  quranReading: 'daily' | 'regularly' | 'learning'
  islamicAttire: string
  islamicEducation?: string
  madhhabOrManhaj?: string
}

export interface PartnerPreferences {
  minAge: number
  maxAge: number
  preferredDivisions: string[]
  maritalStatusAccepted: MaritalStatus[]
  minEducation?: EducationLevel
  religiousExpectations: string
}

export interface BdLocation {
  id: number
  division_en: string
  division_bn: string
  district_en: string
  district_bn: string
  upazila_en: string | null
  upazila_bn: string | null
}

export interface AccountRecord {
  id: string
  email: string
  role: AccountRole
  account_status: AccountStatus
  is_muslim_attested: boolean
  is_bangladesh_eligible: boolean
  preferred_language: LanguageCode
  terms_accepted_at: string | null
  email_verified_at: string | null
  deletion_requested_at: string | null
  deletion_reason: string | null
  last_active_at: string
  created_at: string
  updated_at: string
}

export interface PublicSafeProfilePreview {
  id: string
  biodata_code: string
  gender: Gender
  age: number
  marital_status: MaritalStatus
  height_cm: number | null
  education_level: EducationLevel
  occupation_category: string
  division_en: string
  division_bn: string
  district_en: string
  district_bn: string
  verification_tier: VerificationTier
  requires_guardian_approval: boolean
  prayer_consistency: string
  has_photo: boolean
}

export interface ProfileRecord {
  id: string
  biodata_code: string
  owner_account_id: string | null
  primary_guardian_account_id: string | null
  profile_for: 'self' | 'ward'
  gender: Gender
  date_of_birth: string
  marital_status: MaritalStatus
  height_cm: number | null
  complexion: string | null
  origin_location_id: number | null
  current_location_id: number | null
  education_level: EducationLevel
  education_summary: string
  occupation_category: string
  occupation_summary: string
  religious_practice: ReligiousPractice
  family_overview: string
  about_me: string
  partner_preferences: PartnerPreferences
  requires_guardian_approval: boolean
  completion_percentage: number
  visibility_status: ProfileVisibilityStatus
  verification_tier: VerificationTier
  moderation_notes: string | null
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface ProfilePrivateDetails {
  profile_id: string
  full_legal_name: string
  personal_phone_e164: string
  whatsapp_e164: string | null
  guardian_name: string
  guardian_relationship: string
  guardian_phone_e164: string
  current_address_detail: string
  institution_or_employer: string | null
}

export interface GuardianLinkRecord {
  id: string
  profile_id: string
  guardian_account_id: string | null
  guardian_email: string
  relationship:
    | 'father'
    | 'mother'
    | 'brother'
    | 'sister'
    | 'paternal_uncle'
    | 'maternal_uncle'
    | 'other_wali'
  can_edit_profile: boolean
  can_approve_proposals: boolean
  can_view_unlocked_contacts: boolean
  status: 'pending_acceptance' | 'active' | 'revoked'
  invited_by_account_id: string
  accepted_at: string | null
  revoked_at: string | null
  created_at: string
}

export interface ProposalRecord {
  id: string
  sender_profile_id: string
  receiver_profile_id: string
  initiated_by_account_id: string
  sender_guardian_status: 'not_required' | 'pending' | 'approved' | 'rejected'
  receiver_guardian_status: 'not_required' | 'pending' | 'approved' | 'rejected'
  status:
    | 'awaiting_sender_guardian'
    | 'sent'
    | 'shortlisted'
    | 'accepted'
    | 'declined'
    | 'withdrawn'
    | 'expired'
  intro_note: string
  response_note: string | null
  responded_at: string | null
  expires_at: string
  created_at: string
}

export interface NotificationRecord {
  id: string
  recipient_account_id: string
  type: string
  title_en: string
  title_bn: string
  body_en: string
  body_bn: string
  action_url: string | null
  read_at: string | null
  created_at: string
}
