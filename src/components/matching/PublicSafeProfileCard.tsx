import { Link } from '@tanstack/react-router'
import { Briefcase, GraduationCap, Lock, MapPin, ShieldCheck, UserCheck } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { useLanguage } from '@/lib/i18n/context'
import type { PublicSafeProfilePreview } from '@/lib/types/database'
import { EDUCATION_LABELS, formatHeightCm, MARITAL_LABELS, VERIFICATION_LABELS } from '@/lib/utils'

interface PublicSafeProfileCardProps {
  profile: PublicSafeProfilePreview & { blurredPhotoUrl?: string | null }
  mode: 'public_preview' | 'authenticated_browse'
}

export function PublicSafeProfileCard({ profile, mode }: PublicSafeProfileCardProps) {
  const { lang } = useLanguage()
  const edu = EDUCATION_LABELS[profile.education_level]?.[lang] ?? profile.education_level
  const marital = MARITAL_LABELS[profile.marital_status]?.[lang] ?? profile.marital_status
  const verif = VERIFICATION_LABELS[profile.verification_tier]?.[lang] ?? profile.verification_tier

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between border-b border-slate-100 bg-[#EAF3FC]/60 px-5 py-3">
        <span className="font-mono-code text-xs font-semibold text-[#102C4E]">
          {profile.biodata_code}
        </span>
        <div className="flex items-center gap-1.5">
          <Badge tone="success">
            <ShieldCheck className="h-3 w-3" />
            {verif}
          </Badge>
        </div>
      </div>

      <CardContent className="space-y-4">
        <div className="flex items-start gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-[#EAF3FC] flex items-center justify-center">
            {mode === 'authenticated_browse' && profile.blurredPhotoUrl ? (
              <img
                src={profile.blurredPhotoUrl}
                alt="Protected preview"
                className="h-full w-full object-cover blur-xs"
              />
            ) : (
              <Lock className="h-5 w-5 text-[#174A83]" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-bold text-[#102C4E]">
                {profile.gender === 'bride'
                  ? lang === 'bn'
                    ? 'পাত্রী'
                    : 'Bride'
                  : lang === 'bn'
                    ? 'পাত্র'
                    : 'Groom'}
                , {profile.age} {lang === 'bn' ? 'বছর' : 'yrs'}
              </span>
              <Badge tone="neutral">{marital}</Badge>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-[#2867A8]" />
              {lang === 'bn'
                ? `${profile.district_bn}, ${profile.division_bn}`
                : `${profile.district_en}, ${profile.division_en}`}
            </p>
            <p className="text-xs text-slate-500">
              {lang === 'bn' ? 'উচ্চতা' : 'Height'}: {formatHeightCm(profile.height_cm)}
            </p>
          </div>
        </div>

        <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
          <p className="flex items-center gap-2">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#174A83]" />
            <span className="truncate">{edu}</span>
          </p>
          <p className="flex items-center gap-2">
            <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#174A83]" />
            <span className="truncate">{profile.occupation_category || '—'}</span>
          </p>
          {profile.requires_guardian_approval && (
            <p className="flex items-center gap-2 text-[#174A83] font-medium">
              <UserCheck className="h-3.5 w-3.5 shrink-0" />
              <span>
                {lang === 'bn' ? 'অভিভাবকের (ওয়ালি) অনুমোদন সাপেক্ষে' : 'Guardian-Assisted (Wali)'}
              </span>
            </p>
          )}
        </div>

        {mode === 'authenticated_browse' ? (
          <Link to="/profiles/$biodataCode" params={{ biodataCode: profile.biodata_code }}>
            <Button variant="primary" className="w-full" size="sm">
              {lang === 'bn' ? 'সম্পূর্ণ বায়োডাটা দেখুন' : 'View Full Biodata'}
            </Button>
          </Link>
        ) : (
          <Link to="/auth/register">
            <Button variant="outline" className="w-full" size="sm">
              {lang === 'bn'
                ? 'বিস্তারিত দেখতে নিবন্ধন ও যাচাই করুন'
                : 'Sign In & Verify to View Details'}
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  )
}
