import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { useLanguage } from '@/lib/i18n/context'

export const Route = createFileRoute('/about')({
  component: AboutPage,
})

function AboutPage() {
  const { auth } = Route.useRouteContext()
  const { lang } = useLanguage()

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader auth={auth} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-8">
        <div className="space-y-3">
          <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#174A83]">
            About Dawah Nikah
          </p>
          <h1 className="text-3xl font-bold text-[#102C4E]">
            {lang === 'bn'
              ? 'দাওয়াহ নিকাহ সম্পর্কে'
              : 'Restoring Trust, Modesty & Family Dignity to Muslim Matrimony'}
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            {lang === 'bn'
              ? 'দাওয়াহ নিকাহ বাংলাদেশের মুসলিম সমাজের জন্য একটি সম্পূর্ণ বিনামূল্যে, অলাভজনক ও অভিভাবক-সহায়িত বিবাহ মাধ্যম।'
              : 'Dawah Nikah was conceived to serve Muslim families across Bangladesh with a completely free, non-commercial matrimonial platform where Islamic modesty, guardian participation, and verified safety come before everything else.'}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardContent className="space-y-2">
              <h2 className="text-lg font-bold text-[#102C4E]">Why Free & Non-Profit?</h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Commercial matchmaking platforms often monetize contact details or incentivize endless browsing. Dawah Nikah charges zero fees at every stage so Nikah remains accessible to every sincere Muslim family in Bangladesh.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2">
              <h2 className="text-lg font-bold text-[#102C4E]">Bangladesh & Guardian Focus</h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Covering all 8 divisions and 64 districts of Bangladesh, our workflows honor the role of the Wali (guardian) and comply strictly with Bangladesh legal marriage age standards (21+ for grooms, 18+ for brides).
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-3">
          <Link to="/auth/register">
            <Button>Create Free Account</Button>
          </Link>
          <Link to="/dawah-movement">
            <Button variant="outline">About Dawah Movement</Button>
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
