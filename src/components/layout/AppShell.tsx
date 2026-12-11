import { Link, useNavigate } from '@tanstack/react-router'
import {
  FileCheck2,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Shield,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { LanguageSwitcher } from '@/components/brand/LanguageSwitcher'
import { Badge } from '@/components/ui/Badge'
import { logoutUserFn, type AuthContextPayload } from '@/features/auth/server'
import { useLanguage } from '@/lib/i18n/context'

export function AppShell({
  auth,
  children,
}: {
  auth: AuthContextPayload
  children: ReactNode
}) {
  const { t } = useLanguage()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logoutUserFn()
    await navigate({ to: '/' })
    window.location.reload()
  }

  const navItems = [
    { to: '/dashboard' as const, label: t.nav.dashboard, icon: LayoutDashboard },
    { to: '/browse' as const, label: t.nav.browse, icon: Search },
    { to: '/proposals' as const, label: t.nav.proposals, icon: HeartHandshake },
    { to: '/guardian' as const, label: t.nav.guardian, icon: Users },
    { to: '/settings/profile' as const, label: 'Profile & Settings', icon: Settings },
    { to: '/settings/verification' as const, label: 'Verification', icon: FileCheck2 },
  ]

  const isStaff =
    auth.account?.role === 'moderator' || auth.account?.role === 'super_admin'

  return (
    <div className="min-h-screen bg-[#EAF3FC]/40 pb-20 lg:pb-0">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <Link to="/">
              <BrandLogo />
            </Link>
            {auth.account && (
              <Badge tone="brand" className="hidden sm:inline-flex capitalize">
                {auth.account.role} • {auth.account.account_status.replace('_', ' ')}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
            {isStaff && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#174A83]/25 bg-[#EAF3FC] px-3 py-1.5 text-xs font-semibold text-[#102C4E]"
              >
                <Shield className="h-3.5 w-3.5" />
                {t.nav.admin}
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.nav.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-20 space-y-1 rounded-2xl border border-slate-200 bg-white p-3">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-[#EAF3FC] hover:text-[#174A83]"
                  activeProps={{
                    className:
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold bg-[#174A83] text-white',
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>

      {/* Mobile Bottom Navigation (Capacitor & PWA friendly) */}
      <nav className="safe-area-bottom fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white px-1 pt-1.5 lg:hidden">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-[11px] font-medium text-slate-600"
              activeProps={{
                className:
                  'flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-[11px] font-semibold text-[#174A83]',
              }}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
