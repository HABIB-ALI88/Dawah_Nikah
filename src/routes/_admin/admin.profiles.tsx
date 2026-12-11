import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import {
  getProfileModerationQueueFn,
  moderatePhotoFn,
  moderateProfileFn,
} from '@/features/moderation/server'

export const Route = createFileRoute('/_admin/admin/profiles')({
  loader: () => getProfileModerationQueueFn(),
  component: AdminProfilesPage,
})

function AdminProfilesPage() {
  const { profiles, photos } = Route.useLoaderData()
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [error, setError] = useState('')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">Biodata & Photo Moderation</h1>
        <p className="text-sm text-slate-600">
          Screen biodatas for leaked contact information, policy compliance, and modest photo standards.
        </p>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      {/* Pending Biodatas */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102C4E]">
          Biodatas Pending Review ({profiles.length})
        </h2>
        {profiles.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-slate-500">
              No biodatas pending review.
            </CardContent>
          </Card>
        ) : (
          profiles.map((p) => (
            <Card key={p.id as string}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono-code text-sm font-bold text-[#102C4E]">
                    {String(p.biodata_code)}
                  </span>
                  <Badge tone="warning">{String(p.visibility_status)}</Badge>
                </div>
                <span className="text-xs text-slate-500 capitalize">
                  {String(p.gender)} • DOB {String(p.date_of_birth)}
                </span>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-700">
                <p>
                  <strong>Education:</strong> {String(p.education_summary)}
                </p>
                <p>
                  <strong>Occupation:</strong> {String(p.occupation_summary)}
                </p>
                <p>
                  <strong>Family:</strong> {String(p.family_overview)}
                </p>
                <p>
                  <strong>About:</strong> {String(p.about_me)}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <Input
                    className="max-w-md"
                    placeholder="Moderation notes..."
                    value={notes[p.id as string] ?? ''}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [p.id as string]: e.target.value }))
                    }
                  />
                  <Button
                    size="sm"
                    onClick={async () => {
                      try {
                        await moderateProfileFn({
                          data: {
                            profileId: p.id as string,
                            decision: 'published',
                            notes: notes[p.id as string]?.trim() || 'Approved for publication',
                          },
                        })
                        window.location.reload()
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Action failed')
                      }
                    }}
                  >
                    Approve & Publish
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      try {
                        await moderateProfileFn({
                          data: {
                            profileId: p.id as string,
                            decision: 'changes_requested',
                            notes:
                              notes[p.id as string]?.trim() ||
                              'Please revise biodata details per community guidelines',
                          },
                        })
                        window.location.reload()
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Action failed')
                      }
                    }}
                  >
                    Request Changes
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={async () => {
                      try {
                        await moderateProfileFn({
                          data: {
                            profileId: p.id as string,
                            decision: 'rejected',
                            notes:
                              notes[p.id as string]?.trim() || 'Rejected due to policy violation',
                          },
                        })
                        window.location.reload()
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Action failed')
                      }
                    }}
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      {/* Pending Photos */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102C4E]">
          Private Photos Pending Review ({photos.length})
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((ph) => (
            <Card key={ph.id as string}>
              <CardContent className="space-y-3">
                <span className="font-mono-code text-xs font-bold text-[#102C4E]">
                  {(ph.profile as { biodata_code?: string } | null)?.biodata_code}
                </span>
                {ph.signedUrl && (
                  <img
                    src={ph.signedUrl}
                    alt="Moderation preview"
                    className="h-48 w-full rounded-xl object-cover"
                  />
                )}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={async () => {
                      await moderatePhotoFn({
                        data: {
                          photoId: ph.id as string,
                          decision: 'approved',
                          reason: 'Photo meets modesty & quality guidelines',
                        },
                      })
                      window.location.reload()
                    }}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={async () => {
                      await moderatePhotoFn({
                        data: {
                          photoId: ph.id as string,
                          decision: 'rejected',
                          reason: 'Photo does not comply with platform guidelines',
                        },
                      })
                      window.location.reload()
                    }}
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
