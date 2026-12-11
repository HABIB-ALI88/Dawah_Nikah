import { createFileRoute } from '@tanstack/react-router'
import { Alert } from '@/components/ui/Alert'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Card, CardContent } from '@/components/ui/Card'

export const Route = createFileRoute('/guidelines')({
  component: GuidelinesPage,
})

function GuidelinesPage() {
  const { auth } = Route.useRouteContext()

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader auth={auth} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold text-[#102C4E]">
          Islamic Matrimony & Community Guidelines
        </h1>

        <Alert tone="warning" title="Zero Tolerance for Underage or Deceptive Profiles">
          Bangladesh law strictly requires grooms to be at least 21 years old and brides at least 18 years old. Any profile suspected of under-age misrepresentation is immediately suspended and escalated.
        </Alert>

        <Card>
          <CardContent className="space-y-4 text-sm leading-relaxed text-slate-700">
            <h2 className="text-base font-bold text-[#102C4E]">1. Sincere Nikah Intent Only</h2>
            <p>
              This platform is strictly for lawful Muslim marriage (Nikah). Casual chatting, dating, or soliciting off-platform social handles inside biodata text is prohibited.
            </p>
            <h2 className="text-base font-bold text-[#102C4E]">2. Guardian (Wali) Involvement</h2>
            <p>
              We strongly uphold guardian oversight. Always keep your family informed and verify family references independently before making commitments.
            </p>
            <h2 className="text-base font-bold text-[#102C4E]">3. Honesty & Verification</h2>
            <p>
              All biodata details—age, marital status, education, and occupation—must be truthful. Falsifying NID or marital history leads to permanent account removal.
            </p>
            <h2 className="text-base font-bold text-[#102C4E]">4. Never Pay Anyone</h2>
            <p>
              Dawah Nikah is 100% free. Report any user or external party asking for money, gifts, or processing fees immediately.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  )
}
