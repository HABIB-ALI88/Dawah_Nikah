import type { ProfileRecord } from '@/lib/types/database'

export function calculateProfileCompletion(
  profile: Partial<ProfileRecord> | null,
  hasPrivateDetails: boolean,
): number {
  if (!profile) return 0
  let score = 0
  if (profile.gender && profile.date_of_birth && profile.marital_status) score += 20
  if (profile.origin_location_id && profile.current_location_id) score += 15
  if (profile.education_level && (profile.education_summary?.length ?? 0) >= 10) score += 15
  if (profile.occupation_category && (profile.occupation_summary?.length ?? 0) >= 10) score += 15
  if ((profile.about_me?.length ?? 0) >= 20 && (profile.family_overview?.length ?? 0) >= 20) {
    score += 15
  }
  if (hasPrivateDetails) score += 20
  return Math.min(100, score)
}
