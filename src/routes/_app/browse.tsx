import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Filter, ShieldAlert } from 'lucide-react'
import { PublicSafeProfileCard } from '@/components/matching/PublicSafeProfileCard'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { BD_DIVISIONS } from '@/features/locations/server'
import { searchVerifiedProfilesFn } from '@/features/matching/server'
import type { PublicSafeProfilePreview } from '@/lib/types/database'
import { EDUCATION_LABELS, MARITAL_LABELS } from '@/lib/utils'

export const Route = createFileRoute('/_app/browse')({
  loader: async ({ context }) => {
    if (context.auth.account?.account_status !== 'active') {
      return { locked: true as const, items: [], total: 0, page: 1 }
    }
    const res = await searchVerifiedProfilesFn({ data: { page: 1, pageSize: 12 } })
    return { locked: false as const, ...res }
  },
  component: BrowsePage,
})

function BrowsePage() {
  const initial = Route.useLoaderData()
  const [items, setItems] = useState<
    Array<PublicSafeProfilePreview & { blurredPhotoUrl?: string | null }>
  >(initial.items)
  const [total, setTotal] = useState(initial.total)
  const [loading, setLoading] = useState(false)
  const [division, setDivision] = useState('')
  const [minAge, setMinAge] = useState('')
  const [maxAge, setMaxAge] = useState('')
  const [maritalStatus, setMaritalStatus] = useState('')
  const [educationLevel, setEducationLevel] = useState('')

  if (initial.locked) {
    return (
      <Card>
        <CardContent className="p-8 text-center space-y-4">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="text-xl font-bold text-[#102C4E]">
            Identity Verification Required to Browse
          </h1>
          <p className="mx-auto max-w-md text-sm text-slate-600">
            To protect the privacy of Bangladeshi Muslim families, only verified active accounts may browse full biodatas.
          </p>
          <div className="flex justify-center gap-3">
            <Link to="/settings/verification">
              <Button>Complete Identity Verification</Button>
            </Link>
            <Link to="/onboarding">
              <Button variant="outline">Edit Biodata</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  const applyFilters = async (page = 1) => {
    setLoading(true)
    try {
      const res = await searchVerifiedProfilesFn({
        data: {
          division: division || undefined,
          minAge: minAge ? Number(minAge) : undefined,
          maxAge: maxAge ? Number(maxAge) : undefined,
          maritalStatus: (maritalStatus as 'never_married' | 'divorced' | 'widowed') || undefined,
          educationLevel: (educationLevel as PublicSafeProfilePreview['education_level']) || undefined,
          page,
          pageSize: 12,
        },
      })
      setItems(res.items)
      setTotal(res.total)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">Browse Verified Matches</h1>
        <p className="text-sm text-slate-600">
          Showing approved opposite-gender biodatas across Bangladesh. Photos remain protected until mutual unlock.
        </p>
      </div>

      <Alert tone="info">
        Private contact details are strictly hidden until a proposal is accepted and guardian consent is confirmed.
      </Alert>

      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <Select value={division} onChange={(e) => setDivision(e.target.value)}>
            <option value="">All Divisions</option>
            {BD_DIVISIONS.map((d) => (
              <option key={d.en} value={d.en}>
                {d.en}
              </option>
            ))}
          </Select>

          <Input
            type="number"
            placeholder="Min Age"
            value={minAge}
            onChange={(e) => setMinAge(e.target.value)}
          />
          <Input
            type="number"
            placeholder="Max Age"
            value={maxAge}
            onChange={(e) => setMaxAge(e.target.value)}
          />

          <Select value={maritalStatus} onChange={(e) => setMaritalStatus(e.target.value)}>
            <option value="">Marital Status</option>
            {Object.entries(MARITAL_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.en}
              </option>
            ))}
          </Select>

          <Select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)}>
            <option value="">Education</option>
            {Object.entries(EDUCATION_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.en}
              </option>
            ))}
          </Select>

          <Button onClick={() => applyFilters(1)} loading={loading}>
            <Filter className="h-4 w-4" />
            Search
          </Button>
        </CardContent>
      </Card>

      <p className="text-xs text-slate-500">{total} verified biodata(s) matched</p>

      {items.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-slate-500">
            No matching verified biodatas found. Try adjusting your search filters.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <PublicSafeProfileCard key={item.id} profile={item} mode="authenticated_browse" />
          ))}
        </div>
      )}
    </div>
  )
}
