import { describe, expect, it } from 'vitest'
import { detectImageMimeFromMagicBytes } from '@/lib/security/image-validation'
import { calculateProfileCompletion } from '@/features/profiles/helpers'

describe('Security & Privacy Architecture Checks', () => {
  it('validates image magic bytes and rejects spoofed non-image files', () => {
    const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 1, 2, 3, 4, 5, 6, 7])
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])
    const fakeScript = Buffer.from('<html><script>alert(1)</script></html>')

    expect(detectImageMimeFromMagicBytes(jpegHeader)).toBe('image/jpeg')
    expect(detectImageMimeFromMagicBytes(pngHeader)).toBe('image/png')
    expect(detectImageMimeFromMagicBytes(fakeScript)).toBeNull()
  })

  it('computes profile completion percentage accurately including private vault', () => {
    const incomplete = calculateProfileCompletion(
      {
        gender: 'groom',
        date_of_birth: '1998-01-01',
        marital_status: 'never_married',
      },
      false,
    )
    expect(incomplete).toBe(20)

    const complete = calculateProfileCompletion(
      {
        gender: 'groom',
        date_of_birth: '1998-01-01',
        marital_status: 'never_married',
        origin_location_id: 1,
        current_location_id: 2,
        education_level: 'bachelors',
        education_summary: 'Completed BSc in Engineering in Bangladesh',
        occupation_category: 'Software Engineer',
        occupation_summary: 'Working at a software company in Dhaka',
        about_me: 'Practicing Muslim looking for a righteous spouse.',
        family_overview: 'Respected practicing Muslim family in Dhaka.',
      },
      true,
    )
    expect(complete).toBe(100)
  })
})
