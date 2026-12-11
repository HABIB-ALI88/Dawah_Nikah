import { Link } from '@tanstack/react-router'
import {
  Activity,
  ArrowLeft,
  FileCheck,
  Flag,
  LayoutDashboard,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { Badge } from '@/components/ui/Badge'

export function AdminShell({ role, children }: { role: string; children: ReactNode }) {
  const links = [
    { to: '/admin' as const, label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/verifications' as const, label: 'Verification Queue', icon: FileCheck },
    { to: '/admin/profiles' as const, label: 'Profile Moderation', icon: ShieldCheck },
    { to: '/admin/reports' as const, label: 'Reports & Safety', icon: Flag },
    { to: '/admin/users' as const, label: 'Users & Guardians', icon: Users },
    { to: '/admin/audit-logs' as const, label: 'Audit Logs & Settings', icon: ScrollText },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-[#102C4E] bg-[#102C4E] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo inverted />
            <Badge tone="brand" className="uppercase">
              <Activity className="h-3 w-3" />
              {role} Console
            </Badge>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-[#EAF3FC] hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            User Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_1fr]">
        <aside>
          <nav className="space-y-1 rounded-2xl border border-slate-200 bg-white p-3">
            {links.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  activeOptions={{ exact: item.to === '/admin' }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#EAF3FC] hover:text-[#174A83]"
                  activeProps={{
                    className:
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold bg-[#102C4E] text-white',
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
            <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500 px-3 flex items-center gap-1.5">
              <Settings className="h-3.5 w-3.5" />
              All actions are audit-logged
            </div>
          </nav>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  )
}
