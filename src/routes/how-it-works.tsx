import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'

export const Route = createFileRoute('/how-it-works')({
  component: HowItWorksPage,
})

function HowItWorksPage() {
  const { auth } = Route.useRouteContext()
  const stages = [
    {
      num: '01',
      title: 'Register & Verify Email',
      desc: 'Choose Candidate or Guardian (Wali) role, confirm Bangladesh Muslim eligibility, and verify your email address.',
    },
    {
      num: '02',
      title: 'Create Biodata & Private Contact Vault',
      desc: 'Enter your Islamic practice, education, family overview, and preferences. Private contact numbers and address stay encrypted/isolated in our private PII vault.',
    },
    {
      num: '03',
      title: 'Identity & Age Verification',
      desc: 'Submit your NID, Birth Certificate, or Passport for legal-age (21+ groom, 18+ bride) and identity verification. Documents are scheduled for deletion after review.',
    },
    {
      num: '04',
      title: 'Link Your Guardian (Wali)',
      desc: 'Invite your father, brother, or authorized Wali to co-oversee proposals and protect family involvement.',
    },
    {
      num: '05',
      title: 'Browse & Send Proposals',
      desc: 'Search verified opposite-gender biodatas across Bangladesh’s 64 districts. Send a respectful proposal note (daily limit enforced to prevent spam).',
    },
    {
      num: '06',
      title: 'Mutual Consent & Contact Unlock',
      desc: 'Only when accepted—and approved by guardians if required—are guardian contact details revealed to both families.',
    },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-[#EAF3FC]/30">
      <SiteHeader auth={auth} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-[#102C4E]">How Dawah Nikah Works</h1>
          <p className="text-sm text-slate-600">
            Every step is engineered to protect modesty, verify authenticity, and keep families involved.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {stages.map((s) => (
            <Card key={s.num}>
              <CardContent className="space-y-2">
                <span className="font-mono-code text-xs font-bold text-[#174A83]">
                  STAGE {s.num}
                </span>
                <h2 className="text-lg font-bold text-[#102C4E]">{s.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Link to="/auth/register">
          <Button size="lg">Get Started — 100% Free</Button>
        </Link>
      </main>
      <SiteFooter />
    </div>
  )
}
