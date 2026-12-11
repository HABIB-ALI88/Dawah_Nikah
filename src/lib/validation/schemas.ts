import { z } from 'zod'

/**
 * Bangladesh E.164 phone format: +8801[3-9]XXXXXXXX
 * Accepts 01XXXXXXXXX or +8801XXXXXXXXX and normalizes to +8801XXXXXXXXX
 */
export function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/[\s\-()]/g, '')
  if (/^01[3-9]\d{8}$/.test(digits)) {
    return `+880${digits.slice(1)}`
  }
  if (/^8801[3-9]\d{8}$/.test(digits)) {
    return `+${digits}`
  }
  return digits
}

export const bdPhoneSchema = z
  .string()
  .trim()
  .transform(normalizeBdPhone)
  .refine((val) => /^\+8801[3-9]\d{8}$/.test(val), {
    message: 'Enter a valid Bangladeshi mobile number (+8801XXXXXXXXX or 01XXXXXXXXX)',
  })

/**
 * Computes exact chronological age in Asia/Dhaka (UTC+6) to enforce
 * Bangladesh Child Marriage Restraint Act 2017:
 * - Bride minimum age: 18
 * - Groom minimum age: 21
 */
export function computeAgeDhaka(dobIso: string, referenceDate = new Date()): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dobIso)
  if (!match) return -1

  const birthYear = Number(match[1])
  const birthMonth = Number(match[2])
  const birthDay = Number(match[3])

  // Shift referenceDate to UTC+6 (Bangladesh Standard Time)
  const dhakaNow = new Date(referenceDate.getTime() + 6 * 60 * 60 * 1000)
  const currentYear = dhakaNow.getUTCFullYear()
  const currentMonth = dhakaNow.getUTCMonth() + 1
  const currentDay = dhakaNow.getUTCDate()

  let age = currentYear - birthYear
  if (currentMonth < birthMonth || (currentMonth === birthMonth && currentDay < birthDay)) {
    age -= 1
  }
  return age
}

export function getLegalMinimumMarriageAge(gender: 'groom' | 'bride'): number {
  return gender === 'groom' ? 21 : 18
}

export function isLegalMarriageAge(
  dobIso: string,
  gender: 'groom' | 'bride',
  referenceDate = new Date(),
): boolean {
  const age = computeAgeDhaka(dobIso, referenceDate)
  return age >= getLegalMinimumMarriageAge(gender)
}

/**
 * Screens public-facing free-text fields against accidental or intentional
 * exposure of phone numbers, emails, social links, or handles.
 */
const CONTACT_LEAK_PATTERNS: RegExp[] = [
  /(?:\+?880|0)1[3-9]\d[\d\s-]{7,10}/i,
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i,
  /(?:https?:\/\/|www\.)\S+/i,
  /(?:facebook\.com|fb\.com|wa\.me|t\.me|instagram\.com|imo|whatsapp|telegram)\b/i,
]

export function containsContactLeak(text: string): boolean {
  return CONTACT_LEAK_PATTERNS.some((pattern) => pattern.test(text))
}

export const safePublicTextSchema = (minLen: number, maxLen: number, label: string) =>
  z
    .string()
    .trim()
    .min(minLen, `${label} must be at least ${minLen} characters`)
    .max(maxLen, `${label} cannot exceed ${maxLen} characters`)
    .refine((val) => !containsContactLeak(val), {
      message: `${label} must not contain phone numbers, emails, links, or social media handles`,
    })

export const registerSchema = z
  .object({
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .min(10, 'Password must be at least 10 characters')
      .max(128)
      .regex(/[A-Z]/, 'Password must contain an uppercase letter')
      .regex(/[a-z]/, 'Password must contain a lowercase letter')
      .regex(/[0-9]/, 'Password must contain a number'),
    intendedRole: z.enum(['candidate', 'guardian']),
    isMuslimAttested: z.literal(true, {
      errorMap: () => ({
        message: 'Dawah Nikah is exclusively for Muslim matrimony',
      }),
    }),
    isBangladeshEligible: z.literal(true, {
      errorMap: () => ({
        message: 'Dawah Nikah serves Muslim families and residents of Bangladesh only',
      }),
    }),
    acceptedTerms: z.literal(true, {
      errorMap: () => ({
        message: 'You must accept the Privacy Policy and Islamic Matrimony Terms',
      }),
    }),
    preferredLanguage: z.enum(['en', 'bn']).default('en'),
    turnstileToken: z.string().optional(),
  })

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  turnstileToken: z.string().optional(),
})

export const biodataSchema = z
  .object({
    profileFor: z.enum(['self', 'ward']),
    gender: z.enum(['groom', 'bride']),
    dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
    maritalStatus: z.enum(['never_married', 'divorced', 'widowed']),
    heightCm: z.number().int().min(120).max(230).nullable().optional(),
    complexion: z.string().trim().max(40).nullable().optional(),
    originLocationId: z.number().int().positive(),
    currentLocationId: z.number().int().positive(),
    educationLevel: z.enum([
      'ssc',
      'hsc',
      'bachelors',
      'masters',
      'doctorate',
      'madrasa_alia',
      'madrasa_qawmi',
      'diploma',
      'other',
    ]),
    educationSummary: safePublicTextSchema(10, 400, 'Education summary'),
    occupationCategory: z.string().trim().min(2).max(80),
    occupationSummary: safePublicTextSchema(10, 400, 'Occupation summary'),
    religiousPractice: z.object({
      prayerConsistency: z.enum(['five_daily', 'most_prayers', 'improving']),
      quranReading: z.enum(['daily', 'regularly', 'learning']),
      islamicAttire: safePublicTextSchema(3, 120, 'Islamic attire'),
      islamicEducation: z.string().trim().max(200).optional(),
      madhhabOrManhaj: z.string().trim().max(120).optional(),
    }),
    familyOverview: safePublicTextSchema(20, 600, 'Family overview'),
    aboutMe: safePublicTextSchema(20, 800, 'About section'),
    partnerPreferences: z.object({
      minAge: z.number().int().min(18).max(70),
      maxAge: z.number().int().min(18).max(75),
      preferredDivisions: z.array(z.string()).min(1).max(8),
      maritalStatusAccepted: z
        .array(z.enum(['never_married', 'divorced', 'widowed']))
        .min(1),
      minEducation: z
        .enum([
          'ssc',
          'hsc',
          'bachelors',
          'masters',
          'doctorate',
          'madrasa_alia',
          'madrasa_qawmi',
          'diploma',
          'other',
        ])
        .optional(),
      religiousExpectations: safePublicTextSchema(10, 400, 'Religious expectations'),
    }),
    requiresGuardianApproval: z.boolean().default(true),
  })
  .refine((data) => isLegalMarriageAge(data.dateOfBirth, data.gender), {
    path: ['dateOfBirth'],
    message:
      'Applicant does not meet Bangladesh legal minimum marriage age (21 years for Groom, 18 years for Bride)',
  })
  .refine((data) => data.partnerPreferences.minAge <= data.partnerPreferences.maxAge, {
    path: ['partnerPreferences', 'maxAge'],
    message: 'Maximum preferred age must be greater than or equal to minimum preferred age',
  })

export const privateDetailsSchema = z.object({
  fullLegalName: z.string().trim().min(3, 'Full legal name is required').max(120),
  personalPhoneE164: bdPhoneSchema,
  whatsappE164: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? normalizeBdPhone(v) : null))
    .refine((v) => v === null || /^\+8801[3-9]\d{8}$/.test(v), {
      message: 'Invalid Bangladeshi WhatsApp number',
    }),
  guardianName: z.string().trim().min(3, 'Guardian / Wali name is required').max(120),
  guardianRelationship: z.string().trim().min(2).max(60),
  guardianPhoneE164: bdPhoneSchema,
  currentAddressDetail: z.string().trim().min(10).max(300),
  institutionOrEmployer: z.string().trim().max(160).nullable().optional(),
})

export const guardianInviteSchema = z.object({
  profileId: z.string().uuid(),
  guardianEmail: z.string().trim().email(),
  relationship: z.enum([
    'father',
    'mother',
    'brother',
    'sister',
    'paternal_uncle',
    'maternal_uncle',
    'other_wali',
  ]),
  canEditProfile: z.boolean().default(false),
  canApproveProposals: z.boolean().default(true),
  canViewUnlockedContacts: z.boolean().default(true),
})

export const proposalCreateSchema = z.object({
  senderProfileId: z.string().uuid(),
  receiverProfileId: z.string().uuid(),
  introNote: safePublicTextSchema(20, 600, 'Proposal introduction'),
})

export const verificationSubmissionSchema = z.object({
  profileId: z.string().uuid().nullable().optional(),
  verificationType: z.enum(['nid', 'birth_certificate', 'passport', 'guardian_attestation']),
  claimedDob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gender: z.enum(['groom', 'bride']),
  documentIdentifier: z.string().trim().min(6, 'Document ID number is required').max(40),
  documentFrontPath: z.string().min(5),
  documentBackPath: z.string().optional().nullable(),
  selfiePath: z.string().optional().nullable(),
}).refine((d) => isLegalMarriageAge(d.claimedDob, d.gender), {
  path: ['claimedDob'],
  message: 'Claimed date of birth is below Bangladesh legal marriage age',
})

export const reportCreateSchema = z.object({
  targetProfileId: z.string().uuid().optional().nullable(),
  targetProposalId: z.string().uuid().optional().nullable(),
  category: z.enum([
    'fake_profile',
    'underage_concern',
    'inappropriate_behavior',
    'contact_solicitation',
    'scam',
    'harassment',
    'other',
  ]),
  description: z.string().trim().min(15, 'Please provide clear details').max(1000),
})

export const searchFiltersSchema = z.object({
  gender: z.enum(['groom', 'bride']).optional(),
  division: z.string().trim().optional(),
  district: z.string().trim().optional(),
  minAge: z.coerce.number().int().min(18).max(70).optional(),
  maxAge: z.coerce.number().int().min(18).max(75).optional(),
  maritalStatus: z.enum(['never_married', 'divorced', 'widowed']).optional(),
  educationLevel: z
    .enum([
      'ssc',
      'hsc',
      'bachelors',
      'masters',
      'doctorate',
      'madrasa_alia',
      'madrasa_qawmi',
      'diploma',
      'other',
    ])
    .optional(),
  occupationCategory: z.string().trim().optional(),
  prayerConsistency: z.enum(['five_daily', 'most_prayers', 'improving']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(24).default(12),
})
