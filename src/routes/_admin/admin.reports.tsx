import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { getReportsQueueFn, resolveReportFn } from '@/features/moderation/server'

export const Route = createFileRoute('/_admin/admin/reports')({
  loader: () => getReportsQueueFn(),
  component: AdminReportsPage,
})

function AdminReportsPage() {
  const reports = Route.useLoaderData()
  const [notes, setNotes] = useState<Record<string, string>>({})

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">Reports & Safety Escalations</h1>
        <p className="text-sm text-slate-600">
          Underage concern reports automatically receive critical priority and freeze target profile publication.
        </p>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-slate-500">
            No safety reports in queue.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => {
            const target = r.target_profile as { biodata_code?: string } | null
            return (
              <Card key={r.id as string}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge tone={r.priority === 'critical' ? 'danger' : 'warning'}>
                      {String(r.priority).toUpperCase()}
                    </Badge>
                    <span className="text-sm font-bold text-[#102C4E] capitalize">
                      {String(r.category).replace('_', ' ')}
                    </span>
                    {target?.biodata_code && (
                      <span className="font-mono-code text-xs text-slate-500">
                        Target: {target.biodata_code}
                      </span>
                    )}
                  </div>
                  <Badge tone="neutral">{String(r.status)}</Badge>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="text-slate-700">{String(r.description)}</p>
                  {r.status !== 'resolved' && r.status !== 'dismissed' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        className="max-w-md"
                        placeholder="Resolution notes..."
                        value={notes[r.id as string] ?? ''}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, [r.id as string]: e.target.value }))
                        }
                      />
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={async () => {
                          await resolveReportFn({
                            data: {
                              reportId: r.id as string,
                              status: 'resolved',
                              resolutionNotes:
                                notes[r.id as string]?.trim() || 'Account suspended following investigation',
                              suspendTargetAccount: true,
                            },
                          })
                          window.location.reload()
                        }}
                      >
                        Suspend Target & Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await resolveReportFn({
                            data: {
                              reportId: r.id as string,
                              status: 'dismissed',
                              resolutionNotes:
                                notes[r.id as string]?.trim() || 'Reviewed and dismissed',
                            },
                          })
                          window.location.reload()
                        }}
                      >
                        Dismiss
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
