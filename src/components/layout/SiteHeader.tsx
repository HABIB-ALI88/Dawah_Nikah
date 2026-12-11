import { Link } from '@tanstack/react-router'
import { Bell, Menu, Shield, X } from 'lucide-react'
import { useState } from 'react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { InitiativeBanner } from '@/components/brand/InitiativeBanner'
import { LanguageSwitcher } from '@/components/brand/LanguageSwitcher'
import { Button } from '@/components/ui/Button'
import { useLanguage } from '@/lib/i18n/context'
import type { AuthContextPayload } from '@/features/auth/server'

export function SiteHeader({ auth }: { auth: AuthContextPayload }) {
  const { t } = useLanguage()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isStaff =
    auth.account?.role === 'moderator' || auth.account?.role === 'super_admin'

  const publicLinks = [
    { to: '/find-bride' as const, label: t.nav.findBride },
    { to: '/find-groom' as const, label: t.nav.findGroom },
    { to: '/how-it-works' as const, label: t.nav.howItWorks },
    { to: '/guidelines' as const, label: t.nav.guidelines },
    { to: '/about' as const, label: t.nav.about },
    { to: '/contact' as const, label: t.nav.contact },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <InitiativeBanner />
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="focus:outline-none">
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {publicLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-sm font-medium text-slate-700 transition-colors hover:text-[#174A83]"
              activeProps={{ className: 'text-sm font-semibold text-[#174A83]' }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <LanguageSwitcher />
          {auth.user ? (
            <>
              {isStaff && (
                <Link to="/admin">
                  <Button variant="outline" size="sm">
                    <Shield className="h-4 w-4" />
                    {t.nav.admin}
                  </Button>
                </Link>
              )}
              <Link
                to="/dashboard"
                className="relative inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-[#EAF3FC] hover:text-[#174A83]"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {auth.unreadNotifications > 0 && (
                  <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-600" />
                )}
              </Link>
              <Link to="/dashboard">
                <Button size="sm">{t.nav.dashboard}</Button>
              </Link>
            </>
          ) : (
            <>
              <Link to="/auth/login">
                <Button variant="ghost" size="sm">
                  {t.nav.login}
                </Button>
              </Link>
              <Link to="/auth/register">
                <Button size="sm">{t.nav.register}</Button>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-[#102C4E]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-2">
            {publicLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-[#EAF3FC]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              {auth.user ? (
                <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">{t.nav.dashboard}</Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">
                      {t.nav.login}
                    </Button>
                  </Link>
                  <Link to="/auth/register" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full">{t.nav.register}</Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
