import { createFileRoute } from '@tanstack/react-router'
import { Alert } from '@/components/ui/Alert'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Card, CardContent } from '@/components/ui/Card'

export const Route = createFileRoute('/dawah-movement')({
  component: DawahMovementPage,
})

function DawahMovementPage() {
  const { auth } = Route.useRouteContext()

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader auth={auth} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-6">
        <div className="flex items-center gap-4">
          <img
            src="/assest/Dawah_movment.png"
            alt="Dawah Movement"
            className="h-14 w-auto shrink-0 rounded-xl border border-slate-200 bg-white p-1.5 object-contain"
          />
          <div>
            <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#174A83]">
              Governance & Organizational Alignment
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#102C4E]">
              About Dawah Movement & Proposed Initiative Status
            </h1>
          </div>
        </div>

        <Alert tone="info" title="Proposed Initiative Disclosure">
          Dawah Nikah is designed and architected as a proposed social-welfare initiative under <strong>Dawah Movement</strong>, subject to formal organizational authorization, appointed moderation governance, and compliance review prior to public launch.
        </Alert>

        <Card>
          <CardContent className="space-y-4 text-sm leading-relaxed text-slate-700">
            <p>
              Strong Muslim families are the foundation of a healthy community. Dawah Movement aims to encourage beneficial Islamic community initiatives grounded in sincerity, transparency, and public service.
            </p>
            <p>
              Under this governance model, Dawah Nikah will operate strictly with vetted volunteer and staff moderators, immutable audit logs for every identity verification review, and zero commercial revenue or hidden charges.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  )
}
