import { createFileRoute, Link } from '@tanstack/react-router'
import { FileCheck, Flag, ShieldAlert, ShieldCheck, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { getAdminOverviewFn } from '@/features/moderation/server'

export const Route = createFileRoute('/_admin/admin/')({
  loader: () => getAdminOverviewFn(),
  component: AdminOverviewPage,
})

function AdminOverviewPage() {
  const stats = Route.useLoaderData()

  const cards = [
    {
      label: 'Pending ID Verifications',
      value: stats.pendingVerifications,
      to: '/admin/verifications' as const,
      icon: FileCheck,
      tone: 'text-[#174A83]',
    },
    {
      label: 'Pending Biodatas',
      value: stats.pendingProfiles,
      to: '/admin/profiles' as const,
      icon: ShieldCheck,
      tone: 'text-[#174A83]',
    },
    {
      label: 'Pending Photos',
      value: stats.pendingPhotos,
      to: '/admin/profiles' as const,
      icon: ShieldCheck,
      tone: 'text-[#2867A8]',
    },
    {
      label: 'Critical Underage / Urgent Reports',
      value: stats.criticalReports,
      to: '/admin/reports' as const,
      icon: ShieldAlert,
      tone: 'text-red-700',
    },
    {
      label: 'All Open Safety Reports',
      value: stats.openReports,
      to: '/admin/reports' as const,
      icon: Flag,
      tone: 'text-amber-700',
    },
    {
      label: 'Active Verified Accounts',
      value: stats.activeAccounts,
      to: '/admin/users' as const,
      icon: Users,
      tone: 'text-emerald-700',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102C4E]">Moderation & Governance Overview</h1>
        <p className="text-sm text-slate-600">
          All document views, status transitions, and account actions are recorded in the immutable audit log.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <Link key={c.label} to={c.to}>
              <Card className="hover:border-[#174A83]/40 transition-colors">
                <CardContent className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">{c.label}</p>
                    <p className={`mt-1 text-3xl font-extrabold font-mono-code ${c.tone}`}>
                      {c.value}
                    </p>
                  </div>
                  <Icon className={`h-8 w-8 ${c.tone}`} />
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
