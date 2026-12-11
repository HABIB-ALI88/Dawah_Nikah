import { createFileRoute } from '@tanstack/react-router'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Card, CardContent } from '@/components/ui/Card'

export const Route = createFileRoute('/terms')({
  component: TermsPage,
})

function TermsPage() {
  const { auth } = Route.useRouteContext()

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader auth={auth} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold text-[#102C4E]">Terms & Conditions</h1>
        <Card>
          <CardContent className="space-y-4 text-sm leading-relaxed text-slate-700">
            <p>
              <strong>1. Eligibility:</strong> Dawah Nikah is exclusively for Muslim residents and families of Bangladesh seeking lawful Nikah. Grooms must be at least 21 years old and brides at least 18 years old in compliance with Bangladesh law.
            </p>
            <p>
              <strong>2. Free Service & No Commercial Use:</strong> The platform is 100% free. Commercial matchmakers, paid brokers, and automated scraping are strictly prohibited.
            </p>
            <p>
              <strong>3. Guardian Authority & Consent:</strong> Guardians (Walis) must act honestly and with the ward’s informed consent.
            </p>
            <p>
              <strong>4. Proposed Initiative Disclaimer:</strong> Dawah Nikah operates as a proposed initiative under Dawah Movement, subject to formal organizational authorization.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  )
}
