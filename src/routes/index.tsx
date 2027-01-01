import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Search } from 'lucide-react'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { useLanguage } from '@/lib/i18n/context'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const { auth } = Route.useRouteContext()
  const { lang, t } = useLanguage()

  const steps = [
    {
      step: '01',
      title: lang === 'bn' ? 'বিনামূল্যে নিবন্ধন' : 'Free Registration',
      desc:
        lang === 'bn'
          ? 'পাত্র, পাত্রী অথবা অভিভাবক হিসেবে অ্যাকাউন্ট খুলুন।'
          : 'Create an account as a candidate or guardian.',
    },
    {
      step: '02',
      title: lang === 'bn' ? 'বায়োডাটা ও যাচাই' : 'Biodata & Verification',
      desc:
        lang === 'bn'
          ? 'আপনার তথ্য দিন এবং পরিচয় যাচাই সম্পন্ন করুন।'
          : 'Complete your biodata and verify your identity.',
    },
    {
      step: '03',
      title: lang === 'bn' ? 'শালীন নিকাহ প্রস্তাব' : 'Dignified Proposals',
      desc:
        lang === 'bn'
          ? 'অভিভাবকের সম্মতিতে নিরাপদে যোগাযোগ করুন।'
          : 'Connect safely with guardian-assisted proposals.',
    },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader auth={auth} />

      <main className="flex-1">
        {/* Clean, Minimal Centered Hero */}
        <section className="bg-gradient-to-b from-[#EAF3FC]/80 via-[#EAF3FC]/40 to-white">
          <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:py-28">
            <p className="inline-block rounded-full bg-[#174A83]/10 px-4 py-1.5 text-xs font-semibold text-[#174A83]">
              {t.hero.eyebrow}
            </p>

            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-[#102C4E] sm:text-5xl leading-tight">
              {lang === 'bn'
                ? 'বাংলাদেশের মুসলিমদের জন্য সহজ ও বিশ্বস্ত নিকাহ মাধ্যম'
                : 'Simple, Trusted Muslim Matrimony for Bangladesh'}
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
              {lang === 'bn'
                ? 'সম্পূর্ণ বিনামূল্যে, অভিভাবক-সহায়িত এবং গোপনীয়তা-সুরক্ষিত বিবাহ প্ল্যাটফর্ম।'
                : '100% free, guardian-assisted, and privacy-first matrimony.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/auth/register">
                <Button size="lg" className="px-7">
                  {t.hero.ctaPrimary}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/find-bride">
                <Button size="lg" variant="outline">
                  <Search className="h-4 w-4" />
                  {t.nav.findBride}
                </Button>
              </Link>
              <Link to="/find-groom">
                <Button size="lg" variant="outline">
                  <Search className="h-4 w-4" />
                  {t.nav.findGroom}
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Minimal 3-Step How It Works */}
        <section className="mx-auto max-w-5xl px-4 pb-20 pt-6 sm:px-6">
          <div className="mb-8 text-center">
            <h2 className="text-xl font-bold text-[#102C4E] sm:text-2xl">
              {t.nav.howItWorks}
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((s) => (
              <Card key={s.step} className="border-slate-200/80 bg-white">
                <CardContent className="space-y-2.5 p-6 text-center">
                  <span className="font-mono-code inline-block rounded-lg bg-[#EAF3FC] px-2.5 py-1 text-xs font-bold text-[#174A83]">
                    {s.step}
                  </span>
                  <h3 className="text-base font-bold text-[#102C4E]">{s.title}</h3>
                  <p className="text-sm text-slate-600">{s.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
