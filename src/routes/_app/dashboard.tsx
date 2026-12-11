import { createFileRoute, Link } from '@tanstack/react-router'
import { Bell, CheckCircle2, FileCheck2, HeartHandshake, Search, ShieldAlert, Users } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { getMyNotificationsFn, markNotificationReadFn } from '@/features/safety/server'

export const Route = createFileRoute('/_app/dashboard')({
  loader: async () => {
    const notifications = await getMyNotificationsFn()
    return { notifications }
  },
  component: DashboardPage,
})

function DashboardPage() {
  const { auth } = Route.useRouteContext()
  const { notifications: initialNotifs } = Route.useLoaderData()
  const [notifications, setNotifications] = useState(initialNotifs)

  const account = auth.account
  const profile = auth.ownProfile
  const isVerifiedActive = account?.account_status === 'active'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#102C4E]">Assalamu Alaikum</h1>
          <p className="text-sm text-slate-600">
            Welcome to your Dawah Nikah workspace ({account?.email}).
          </p>
        </div>
        {profile && (
          <Badge tone="navy" className="font-mono-code">
            {profile.biodata_code}
          </Badge>
        )}
      </div>

      {!isVerifiedActive && (
        <Alert tone="warning" title="Verification Required Before Browsing">
          Your account status is currently <strong>{account?.account_status.replace('_', ' ')}</strong>. Complete your biodata and submit identity verification to unlock full search and proposals.
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/onboarding">
              <Button size="sm">Complete Onboarding</Button>
            </Link>
            <Link to="/settings/verification">
              <Button size="sm" variant="outline">
                Submit ID Verification
              </Button>
            </Link>
          </div>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="space-y-2">
            <p className="text-xs font-medium text-slate-500">Account Status</p>
            <p className="text-lg font-bold capitalize text-[#102C4E]">
              {account?.account_status.replace('_', ' ')}
            </p>
            <Link to="/settings/verification" className="text-xs font-medium text-[#174A83] hover:underline">
              Verification status →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2">
            <p className="text-xs font-medium text-slate-500">Biodata Completion</p>
            <p className="text-lg font-bold text-[#102C4E]">
              {profile ? `${profile.completion_percentage}%` : 'Not Created'}
            </p>
            <Link to="/settings/profile" className="text-xs font-medium text-[#174A83] hover:underline">
              {profile ? 'Edit biodata →' : 'Create biodata →'}
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2">
            <p className="text-xs font-medium text-slate-500">Guardian Oversight</p>
            <p className="text-lg font-bold text-[#102C4E]">Wali Portal</p>
            <Link to="/guardian" className="text-xs font-medium text-[#174A83] hover:underline">
              Manage guardian links →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2">
            <p className="text-xs font-medium text-slate-500">Matrimonial Search</p>
            <p className="text-lg font-bold text-[#102C4E]">
              {isVerifiedActive ? 'Unlocked' : 'Locked'}
            </p>
            <Link to="/browse" className="text-xs font-medium text-[#174A83] hover:underline">
              Browse verified profiles →
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link to="/browse">
          <Card className="h-full hover:border-[#174A83]/40 transition-colors">
            <CardContent className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3FC] text-[#174A83]">
                <Search className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-[#102C4E]">Browse Verified Matches</p>
                <p className="text-xs text-slate-500">Filter by Bangladesh district, age, deen</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/proposals">
          <Card className="h-full hover:border-[#174A83]/40 transition-colors">
            <CardContent className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3FC] text-[#174A83]">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-[#102C4E]">Nikah Proposals</p>
                <p className="text-xs text-slate-500">Review incoming & accepted contacts</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/guardian">
          <Card className="h-full hover:border-[#174A83]/40 transition-colors">
            <CardContent className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3FC] text-[#174A83]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-[#102C4E]">Guardian / Wali Portal</p>
                <p className="text-xs text-slate-500">Invite family or manage ward approvals</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Notifications */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#174A83]" />
            <h2 className="text-base font-bold text-[#102C4E]">Recent Notifications</h2>
          </div>
          <span className="text-xs text-slate-500">
            {notifications.filter((n) => !n.read_at).length} unread
          </span>
        </CardHeader>
        <CardContent>
          {notifications.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
              <FileCheck2 className="h-6 w-6 text-slate-400" />
              No notifications yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map((n) => (
                <div key={n.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      {!n.read_at ? (
                        <ShieldAlert className="h-4 w-4 text-[#174A83]" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                      <p className="text-sm font-semibold text-[#102C4E]">{n.title_en}</p>
                    </div>
                    <p className="text-xs text-slate-600">{n.body_en}</p>
                  </div>
                  {!n.read_at && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={async () => {
                        await markNotificationReadFn({ data: { notificationId: n.id } })
                        setNotifications((prev) =>
                          prev.map((item) =>
                            item.id === n.id
                              ? { ...item, read_at: new Date().toISOString() }
                              : item,
                          ),
                        )
                      }}
                    >
                      Mark read
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
