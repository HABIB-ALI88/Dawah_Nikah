import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import {
  getAuditLogsAndSettingsFn,
  updatePlatformSettingFn,
} from '@/features/moderation/server'

export const Route = createFileRoute('/_admin/admin/audit-logs')({
  loader: () => getAuditLogsAndSettingsFn(),
  component: AdminAuditLogsPage,
})

function AdminAuditLogsPage() {
  const { auth } = Route.useRouteContext()
  const { logs, settings } = Route.useLoaderData()
  const [error, setError] = useState('')
  const isSuperAdmin = auth.account?.role === 'super_admin'

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">
          Audit Logs & Platform Settings
        </h1>
        <p className="text-sm text-slate-600">
          Append-only record of moderation actions and Dawah Movement governance settings.
        </p>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      <Card>
        <CardHeader>
          <h2 className="text-base font-bold text-[#102C4E]">Platform Settings</h2>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100">
          {settings.map((s) => (
            <div key={s.key as string} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-mono-code font-bold text-[#102C4E]">{String(s.key)}</p>
                <p className="text-xs text-slate-500">{String(s.description)}</p>
                <pre className="mt-1 font-mono-code text-xs text-slate-700">
                  {JSON.stringify(s.value)}
                </pre>
              </div>
              {isSuperAdmin && s.key === 'require_id_before_browse' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    try {
                      const curr = Boolean((s.value as { enabled?: boolean })?.enabled)
                      await updatePlatformSettingFn({
                        data: {
                          key: s.key as string,
                          value: { enabled: !curr },
                          reason: 'Super admin toggled verification gate',
                        },
                      })
                      window.location.reload()
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Update failed')
                    }
                  }}
                >
                  Toggle
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-bold text-[#102C4E]">
            Immutable Moderation Audit Trail (Latest 100)
          </h2>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4">Timestamp</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Action</th>
                <th className="py-2 pr-4">Resource</th>
                <th className="py-2">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id as string}>
                  <td className="py-2 pr-4 font-mono-code text-slate-600 whitespace-nowrap">
                    {new Date(String(log.created_at)).toISOString().slice(0, 19).replace('T', ' ')}
                  </td>
                  <td className="py-2 pr-4 uppercase font-medium">{String(log.actor_role)}</td>
                  <td className="py-2 pr-4 font-mono-code text-[#174A83]">{String(log.action)}</td>
                  <td className="py-2 pr-4 font-mono-code">{String(log.resource_type)}</td>
                  <td className="py-2 text-slate-700">{String(log.reason)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
