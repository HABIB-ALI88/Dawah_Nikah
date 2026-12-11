import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import {
  adminUpdateAccountFn,
  getAdminUsersAndGuardiansFn,
} from '@/features/moderation/server'

export const Route = createFileRoute('/_admin/admin/users')({
  loader: () => getAdminUsersAndGuardiansFn(),
  component: AdminUsersPage,
})

function AdminUsersPage() {
  const { auth } = Route.useRouteContext()
  const { users, guardianLinks } = Route.useLoaderData()
  const [error, setError] = useState('')
  const isSuperAdmin = auth.account?.role === 'super_admin'

  const updateUser = async (
    targetAccountId: string,
    payload: {
      accountStatus?: 'active' | 'suspended' | 'banned'
      role?: 'candidate' | 'guardian' | 'moderator'
    },
  ) => {
    setError('')
    try {
      await adminUpdateAccountFn({
        data: {
          targetAccountId,
          ...payload,
          reason: 'Administrative action via Moderation Console',
        },
      })
      window.location.reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">Users & Guardian Links</h1>
        <p className="text-sm text-slate-600">
          Manage account status, suspensions, and guardian-ward relationships.
        </p>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      <Card>
        <CardHeader>
          <h2 className="text-base font-bold text-[#102C4E]">Registered Accounts</h2>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100">
          {users.map((u) => (
            <div key={u.id as string} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-semibold text-[#102C4E]">{String(u.email)}</p>
                <p className="font-mono-code text-xs text-slate-500">
                  Role: {String(u.role)} • Status: {String(u.account_status)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {u.account_status !== 'active' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateUser(u.id as string, { accountStatus: 'active' })}
                  >
                    Activate
                  </Button>
                )}
                {u.account_status !== 'suspended' && u.role !== 'super_admin' && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => updateUser(u.id as string, { accountStatus: 'suspended' })}
                  >
                    Suspend
                  </Button>
                )}
                {isSuperAdmin && u.role === 'candidate' && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => updateUser(u.id as string, { role: 'moderator' })}
                  >
                    Promote Moderator
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-bold text-[#102C4E]">Guardian Links</h2>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100">
          {guardianLinks.map((gl) => (
            <div key={gl.id as string} className="flex items-center justify-between py-2.5 text-sm">
              <div>
                <p className="font-medium text-[#102C4E]">
                  Guardian: {String(gl.guardian_email)} ({String(gl.relationship)})
                </p>
                <p className="font-mono-code text-xs text-slate-500">
                  Biodata: {(gl.profile as { biodata_code?: string } | null)?.biodata_code}
                </p>
              </div>
              <Badge tone={gl.status === 'active' ? 'success' : 'warning'}>
                {String(gl.status)}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
