import { describe, expect, it } from 'vitest'
import { formatUserError } from '@/lib/validation/errors'
import {
  biodataSchema,
  computeAgeDhaka,
  containsContactLeak,
  isLegalMarriageAge,
  normalizeBdPhone,
  privateDetailsSchema,
  registerSchema,
  verificationSubmissionSchema,
} from '@/lib/validation/schemas'

describe('Bangladesh Legal Marriage Age & Validation Rules', () => {
  const fixedNow = new Date('2026-12-11T12:00:00Z')

  it('computes age accurately in Asia/Dhaka timezone', () => {
    expect(computeAgeDhaka('2005-12-11', fixedNow)).toBe(21)
    expect(computeAgeDhaka('2005-12-12', fixedNow)).toBe(20)
  })

  it('enforces minimum age 21 for groom and 18 for bride', () => {
    expect(isLegalMarriageAge('2005-01-01', 'groom', fixedNow)).toBe(true)
    expect(isLegalMarriageAge('2007-01-01', 'groom', fixedNow)).toBe(false)
    expect(isLegalMarriageAge('2008-01-01', 'bride', fixedNow)).toBe(true)
    expect(isLegalMarriageAge('2010-01-01', 'bride', fixedNow)).toBe(false)
  })

  it('rejects underage biodata submissions via Zod schema', () => {
    const result = biodataSchema.safeParse({
      profileFor: 'self',
      gender: 'groom',
      dateOfBirth: '2007-05-01', // 19 yrs old in 2026 -> underage for groom (21+)
      maritalStatus: 'never_married',
      originLocationId: 1,
      currentLocationId: 1,
      educationLevel: 'bachelors',
      educationSummary: 'BSc in Computer Science from a public university',
      occupationCategory: 'Engineer',
      occupationSummary: 'Working as a junior software developer in Dhaka',
      religiousPractice: {
        prayerConsistency: 'five_daily',
        quranReading: 'daily',
        islamicAttire: 'Beard and modest Sunnah attire',
      },
      familyOverview: 'Practicing Muslim family residing in Dhaka with parents and two siblings.',
      aboutMe: 'Seeking a righteous spouse for a peaceful Islamic household.',
      partnerPreferences: {
        minAge: 18,
        maxAge: 25,
        preferredDivisions: ['Dhaka'],
        maritalStatusAccepted: ['never_married'],
        religiousExpectations: 'Practicing Muslimah observing hijab and daily salah.',
      },
      requiresGuardianApproval: true,
    })

    expect(result.success).toBe(false)
  })

  it('rejects underage verification submissions', () => {
    const res = verificationSubmissionSchema.safeParse({
      verificationType: 'nid',
      claimedDob: '2011-02-15',
      gender: 'bride',
      documentIdentifier: '1999123456789',
      documentFrontPath: 'user-1/front.jpg',
    })
    expect(res.success).toBe(false)
  })

  it('normalizes and validates Bangladeshi phone numbers', () => {
    expect(normalizeBdPhone('01712345678')).toBe('+8801712345678')
    expect(normalizeBdPhone('+880 1812-345678')).toBe('+8801812345678')

    const validPrivate = privateDetailsSchema.safeParse({
      fullLegalName: 'Abdullah Al Mamun',
      personalPhoneE164: '01712345678',
      whatsappE164: '01712345678',
      guardianName: 'Md. Abdul Karim',
      guardianRelationship: 'Father',
      guardianPhoneE164: '01812345678',
      currentAddressDetail: 'House 12, Road 4, Mirpur 10, Dhaka',
    })
    expect(validPrivate.success).toBe(true)

    const invalidPrivate = privateDetailsSchema.safeParse({
      fullLegalName: 'Test User',
      personalPhoneE164: '+14155550199', // Non-BD phone rejected
      guardianName: 'Parent',
      guardianRelationship: 'Father',
      guardianPhoneE164: '01812345678',
      currentAddressDetail: 'Some street address in Dhaka',
    })
    expect(invalidPrivate.success).toBe(false)
  })

  it('detects contact leaks in public-safe free-text fields', () => {
    expect(containsContactLeak('Contact me at 01712345678')).toBe(true)
    expect(containsContactLeak('Email: example@gmail.com')).toBe(true)
    expect(containsContactLeak('Find me on facebook.com/user')).toBe(true)
    expect(
      containsContactLeak('Practicing family from Cumilla valuing Islamic character.'),
    ).toBe(false)
  })

  it('requires Muslim and Bangladesh attestations during registration', () => {
    const missingAttestation = registerSchema.safeParse({
      email: 'user@example.com',
      password: 'StrongPassword1',
      intendedRole: 'candidate',
      isMuslimAttested: false,
      isBangladeshEligible: true,
      acceptedTerms: true,
    })
    expect(missingAttestation.success).toBe(false)
  })

  it('formats raw Zod JSON error strings into user-friendly messages', () => {
    const rawJson = JSON.stringify([
      {
        validation: 'regex',
        code: 'invalid_string',
        message: 'Password must contain an uppercase letter',
        path: ['password'],
      },
      {
        validation: 'regex',
        code: 'invalid_string',
        message: 'Password must contain a lowercase letter',
        path: ['password'],
      },
    ])

    const formatted = formatUserError(new Error(rawJson))
    expect(formatted).toBe(
      'Password must contain an uppercase letter • Password must contain a lowercase letter',
    )
    expect(formatted).not.toContain('"code"')
  })
})
