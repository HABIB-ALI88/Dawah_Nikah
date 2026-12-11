import { createFileRoute, Link } from '@tanstack/react-router'
import {
  CheckCircle2,
  EyeOff,
  FileCheck2,
  HeartHandshake,
  Lock,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { useLanguage } from '@/lib/i18n/context'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const { auth } = Route.useRouteContext()
  const { lang, t } = useLanguage()

  const pillars = [
    {
      icon: HeartHandshake,
      title: lang === 'bn' ? '১০০% বিনামূল্যে আজীবন' : '100% Free Forever',
      desc:
        lang === 'bn'
          ? 'নিবন্ধন, বায়োডাটা প্রকাশ, প্রস্তাব প্রেরণ বা যোগাযোগ—কোনো ধাপেই কোনো ফি বা কমিশন নেই।'
          : 'Zero registration fees, zero paid boosts, and zero contact unlock charges. Ever.',
    },
    {
      icon: Users,
      title: lang === 'bn' ? 'অভিভাবক (ওয়ালি) অংশগ্রহণ' : 'Guardian / Wali Participation',
      desc:
        lang === 'bn'
          ? 'পিতা-মাতা বা অভিভাবক পাত্র/পাত্রীর পক্ষ থেকে প্রোফাইল পরিচালনা এবং প্রস্তাব অনুমোদন করতে পারেন।'
          : 'Parents and Walis can oversee profiles, approve proposals, and receive guardian contacts first.',
    },
    {
      icon: EyeOff,
      title: lang === 'bn' ? 'শূন্য পাবলিক এক্সপোজার' : 'Zero Public Data Exposure',
      desc:
        lang === 'bn'
          ? 'ব্যক্তিগত ফোন নম্বর, নাম বা ছবি কখনোই উন্মুক্ত করা হয় না। শুধু সম্মতিতে যোগাযোগ উন্মুক্ত হয়।'
          : 'No public phone numbers, no public photo URLs, and strict short-lived signed image access.',
    },
    {
      icon: Scale,
      title: lang === 'bn' ? 'আইনি বয়স ও পরিচয় যাচাই' : 'Verified Identity & Legal Age',
      desc:
        lang === 'bn'
          ? 'বাংলাদেশের আইন অনুযায়ী পাত্রের বয়স ন্যূনতম ২১ ও পাত্রীর ১৮ বছর এবং এনআইডি যাচাই বাধ্যতামূলক।'
          : 'Enforces Bangladesh legal marriage age (Groom 21+, Bride 18+) plus mandatory identity review.',
    },
  ]

  const steps = [
    {
      step: '01',
      title: lang === 'bn' ? 'নিবন্ধন ও যোগ্যতা নিশ্চিতকরণ' : 'Register & Attest Eligibility',
      desc:
        lang === 'bn'
          ? 'বাংলাদেশি মুসলিম পাত্র/পাত্রী অথবা অভিভাবক হিসেবে বিনামূল্যে অ্যাকাউন্ট খুলুন।'
          : 'Sign up free as a Candidate or Guardian/Wali, attesting Bangladesh Muslim eligibility and legal age.',
    },
    {
      step: '02',
      title: lang === 'bn' ? 'বায়োডাটা ও পরিচয় যাচাই' : 'Complete Biodata & Verify ID',
      desc:
        lang === 'bn'
          ? 'দ্বীনি চর্চা, শিক্ষা, পরিবার ও অভিভাবকের তথ্য যুক্ত করে এনআইডি যাচাই সম্পন্ন করুন।'
          : 'Submit Islamic practice, education, family overview, private guardian contact, and identity verification.',
    },
    {
      step: '03',
      title: lang === 'bn' ? 'অভিভাবক-সম্মত নিকাহ প্রস্তাব' : 'Guardian-Assisted Nikah Proposals',
      desc:
        lang === 'bn'
          ? 'শালীনভাবে প্রস্তাব পাঠান ও গ্রহণ করুন; উভয় পক্ষ ও ওয়ালির সম্মতিতে যোগাযোগ তথ্য শেয়ার হয়।'
          : 'Send dignified proposals; contact details unlock only upon mutual acceptance and guardian consent.',
    },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader auth={auth} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#102C4E] via-[#174A83] to-[#2867A8] text-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
            <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-6">
                <Badge tone="brand" className="bg-[#EAF3FC] text-[#102C4E]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t.hero.eyebrow}
                </Badge>

                <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight">
                  {t.hero.title}
                </h1>

                <p className="max-w-2xl text-base leading-relaxed text-[#EAF3FC]/90 sm:text-lg">
                  {t.hero.subtitle}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link to="/auth/register">
                    <Button
                      size="lg"
                      className="bg-white text-[#102C4E] hover:bg-[#EAF3FC]"
                    >
                      {t.hero.ctaPrimary}
                    </Button>
                  </Link>
                  <Link to="/find-bride">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-white/40 bg-transparent text-white hover:bg-white/10"
                    >
                      {t.nav.findBride}
                    </Button>
                  </Link>
                  <Link to="/find-groom">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-white/40 bg-transparent text-white hover:bg-white/10"
                    >
                      {t.nav.findGroom}
                    </Button>
                  </Link>
                </div>

                <div className="grid gap-2.5 pt-4 text-xs sm:grid-cols-2 text-[#EAF3FC]">
                  {[t.hero.trust1, t.hero.trust2, t.hero.trust3, t.hero.trust4].map((line) => (
                    <div key={line} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Privacy Architecture Summary Card */}
              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-xs uppercase tracking-wider text-[#EAF3FC]">
                    Privacy Architecture
                  </span>
                  <Lock className="h-4 w-4 text-[#EAF3FC]" />
                </div>
                <div className="space-y-3 text-sm">
                  <div className="rounded-xl bg-[#102C4E]/70 p-3.5">
                    <p className="font-semibold text-white">1. Segregated PII Vault</p>
                    <p className="mt-1 text-xs text-[#EAF3FC]/80">
                      Phone numbers, full legal names, and home addresses never appear in public biodata queries.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#102C4E]/70 p-3.5">
                    <p className="font-semibold text-white">2. Private Blurred Media</p>
                    <p className="mt-1 text-xs text-[#EAF3FC]/80">
                      EXIF metadata stripped server-side. Photos served only via 90-second authorized signed URLs.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#102C4E]/70 p-3.5">
                    <p className="font-semibold text-white">3. Wali-First Contact Unlock</p>
                    <p className="mt-1 text-xs text-[#EAF3FC]/80">
                      Accepted proposals share guardian contact details first by default, preserving dignity.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <h2 className="text-2xl font-bold text-[#102C4E] sm:text-3xl">
              {lang === 'bn'
                ? 'কেন দাওয়াহ নিকাহ আলাদা?'
                : 'Built on Islamic Dignity & Technical Trust'}
            </h2>
            <p className="text-sm text-slate-600">
              {lang === 'bn'
                ? 'বাণিজ্যিক ডেটিং অ্যাপ নয়—পরিবার-কেন্দ্রিক, নিরাপদ ও সম্পূর্ণ অলাভজনক নিকাহ সেবা।'
                : 'Not a commercial dating app—a family-centered, non-profit Nikah service for Bangladesh.'}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.title} className="border-slate-200">
                  <CardContent className="space-y-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3FC] text-[#174A83]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-[#102C4E]">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-slate-600">{item.desc}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-[#EAF3FC]/60 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
              <div>
                <h2 className="text-2xl font-bold text-[#102C4E] sm:text-3xl">
                  {t.nav.howItWorks}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {lang === 'bn'
                    ? 'তিনটি স্বচ্ছ ও নিরাপদ ধাপে পবিত্র নিকাহর পথে অগ্রসর হোন।'
                    : 'Three structured steps from verified registration to guardian-assisted proposal.'}
                </p>
              </div>
              <Link to="/how-it-works">
                <Button variant="outline" size="sm">
                  {lang === 'bn' ? 'বিস্তারিত দেখুন' : 'Full Process Guide'}
                </Button>
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {steps.map((s) => (
                <Card key={s.step} className="bg-white">
                  <CardContent className="space-y-3">
                    <span className="font-mono-code inline-block rounded-lg bg-[#174A83] px-2.5 py-1 text-xs font-bold text-white">
                      STEP {s.step}
                    </span>
                    <h3 className="text-lg font-bold text-[#102C4E]">{s.title}</h3>
                    <p className="text-sm leading-relaxed text-slate-600">{s.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Dawah Movement Notice & CTA */}
        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <Card className="border-[#174A83]/20 bg-[#102C4E] text-white">
            <CardContent className="flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#EAF3FC]">
                  <FileCheck2 className="h-4 w-4" />
                  Organizational Governance Notice
                </div>
                <h2 className="text-2xl font-bold">
                  {lang === 'bn'
                    ? 'দাওয়াহ মুভমেন্ট-এর প্রস্তাবিত উদ্যোগ'
                    : 'Proposed Initiative Under Dawah Movement'}
                </h2>
                <p className="text-sm text-[#EAF3FC]/85 leading-relaxed">
                  {lang === 'bn'
                    ? 'দাওয়াহ নিকাহ একটি সম্পূর্ণ বিনামূল্যের প্রস্তাবিত কমিউনিটি সেবা, যা দাওয়াহ মুভমেন্ট-এর আনুষ্ঠানিক অনুমোদন ও তত্ত্বাবধান সাপেক্ষে পরিচালিত হবে।'
                    : 'Dawah Nikah is structured as a 100% free community service under Dawah Movement, subject to formal organizational authorization and vetted moderation governance.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/dawah-movement">
                  <Button className="bg-white text-[#102C4E] hover:bg-[#EAF3FC]">
                    {lang === 'bn' ? 'আরও জানুন' : 'Read Governance Note'}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
