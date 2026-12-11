import { useState } from 'react'
import { Filter, ShieldAlert } from 'lucide-react'
import { PublicSafeProfileCard } from '@/components/matching/PublicSafeProfileCard'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { BD_DIVISIONS } from '@/features/locations/server'
import { useLanguage } from '@/lib/i18n/context'
import type { PublicSafeProfilePreview } from '@/lib/types/database'
import { EDUCATION_LABELS, MARITAL_LABELS } from '@/lib/utils'

interface PublicPreviewSearchProps {
  gender: 'bride' | 'groom'
  initialItems: PublicSafeProfilePreview[]
  initialTotal: number
  configured: boolean
  onSearch: (filters: Record<string, string | number | undefined>) => Promise<{
    items: PublicSafeProfilePreview[]
    total: number
    page: number
  }>
}

export function PublicPreviewSearch({
  gender,
  initialItems,
  initialTotal,
  configured,
  onSearch,
}: PublicPreviewSearchProps) {
  const { lang } = useLanguage()
  const [items, setItems] = useState(initialItems)
  const [total, setTotal] = useState(initialTotal)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)

  const [division, setDivision] = useState('')
  const [minAge, setMinAge] = useState(gender === 'groom' ? '21' : '18')
  const [maxAge, setMaxAge] = useState('45')
  const [maritalStatus, setMaritalStatus] = useState('')
  const [educationLevel, setEducationLevel] = useState('')
  const [occupationCategory, setOccupationCategory] = useState('')

  const runSearch = async (targetPage = 1) => {
    setLoading(true)
    try {
      const res = await onSearch({
        gender,
        division: division || undefined,
        minAge: Number(minAge) || undefined,
        maxAge: Number(maxAge) || undefined,
        maritalStatus: maritalStatus || undefined,
        educationLevel: educationLevel || undefined,
        occupationCategory: occupationCategory || undefined,
        page: targetPage,
        pageSize: 12,
      })
      setItems(res.items)
      setTotal(res.total)
      setPage(res.page)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Alert tone="info" title={lang === 'bn' ? 'গোপনীয়তা সুরক্ষিত প্রিভিউ' : 'Privacy-First Public Preview'}>
        {lang === 'bn'
          ? 'নিরাপত্তা ও পর্দার স্বার্থে পাবলিক প্রিভিউতে কোনো নাম, ছবি বা যোগাযোগ নম্বর দেখানো হয় না। সম্পূর্ণ বায়োডাটা দেখতে নিবন্ধন ও পরিচয় যাচাই সম্পন্ন করুন।'
          : 'For modesty and security, public previews never display names, private photos, or contact details. Register and verify your identity to view full biodatas.'}
      </Alert>

      {!configured && (
        <Alert tone="warning" title="Database Environment Not Yet Connected">
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4" />
            Configure Supabase environment variables and apply migrations to load live verified biodatas.
          </span>
        </Alert>
      )}

      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#102C4E]">
              {lang === 'bn' ? 'বিভাগ' : 'Division'}
            </label>
            <Select value={division} onChange={(e) => setDivision(e.target.value)}>
              <option value="">{lang === 'bn' ? 'সকল বিভাগ' : 'All Divisions'}</option>
              {BD_DIVISIONS.map((d) => (
                <option key={d.en} value={d.en}>
                  {lang === 'bn' ? d.bn : d.en}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#102C4E]">
              {lang === 'bn' ? 'সর্বনিম্ন বয়স' : 'Min Age'}
            </label>
            <Input
              type="number"
              min={gender === 'groom' ? 21 : 18}
              max={70}
              value={minAge}
              onChange={(e) => setMinAge(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#102C4E]">
              {lang === 'bn' ? 'সর্বোচ্চ বয়স' : 'Max Age'}
            </label>
            <Input
              type="number"
              min={18}
              max={75}
              value={maxAge}
              onChange={(e) => setMaxAge(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#102C4E]">
              {lang === 'bn' ? 'বৈবাহিক অবস্থা' : 'Marital Status'}
            </label>
            <Select value={maritalStatus} onChange={(e) => setMaritalStatus(e.target.value)}>
              <option value="">{lang === 'bn' ? 'সকল' : 'Any'}</option>
              {Object.entries(MARITAL_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v[lang]}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#102C4E]">
              {lang === 'bn' ? 'শিক্ষাগত যোগ্যতা' : 'Education'}
            </label>
            <Select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)}>
              <option value="">{lang === 'bn' ? 'সকল' : 'Any'}</option>
              {Object.entries(EDUCATION_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v[lang]}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-col justify-end gap-2">
            <Input
              placeholder={lang === 'bn' ? 'পেশা (যেমন: প্রকৌশলী)' : 'Profession'}
              value={occupationCategory}
              onChange={(e) => setOccupationCategory(e.target.value)}
            />
            <Button onClick={() => runSearch(1)} loading={loading} className="w-full" size="sm">
              <Filter className="h-4 w-4" />
              {lang === 'bn' ? 'খুঁজুন' : 'Apply Filters'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          {lang === 'bn' ? `মোট ${total}টি প্রিভিউ` : `${total} public-safe preview(s)`}
        </span>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <p className="text-base font-semibold text-[#102C4E]">
              {lang === 'bn' ? 'কোনো প্রকাশিত বায়োডাটা পাওয়া যায়নি' : 'No published previews match these filters'}
            </p>
            <p className="text-sm text-slate-500">
              {lang === 'bn'
                ? 'ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন অথবা আপনার নিজের বায়োডাটা তৈরি করুন।'
                : 'Try broadening your filters or register to create the next verified biodata.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <PublicSafeProfileCard key={item.id} profile={item} mode="public_preview" />
          ))}
        </div>
      )}

      {total > 12 && (
        <div className="flex justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => runSearch(page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page * 12 >= total || loading}
            onClick={() => runSearch(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
