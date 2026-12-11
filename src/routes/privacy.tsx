import { createFileRoute } from '@tanstack/react-router'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Card, CardContent } from '@/components/ui/Card'

export const Route = createFileRoute('/privacy')({
  component: PrivacyPage,
})

function PrivacyPage() {
  const { auth } = Route.useRouteContext()

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader auth={auth} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold text-[#102C4E]">Privacy Policy</h1>
        <Card>
          <CardContent className="space-y-4 text-sm leading-relaxed text-slate-700">
            <p>
              <strong>Data Minimization:</strong> Dawah Nikah separates non-identifying matrimonial biodata from personal contact details (`profile_private_details`). Your full legal name, phone numbers, and exact home address are never shown publicly.
            </p>
            <p>
              <strong>Private Photos:</strong> Profile photos are stored in private non-public storage. EXIF GPS/device metadata is stripped on upload. Un-unlocked viewers only receive blurred previews or hidden placeholders via short-lived signed URLs.
            </p>
            <p>
              <strong>Identity Document Retention:</strong> Uploaded NID, Birth Certificate, or Passport images are strictly accessible to audited moderators during verification review and are scheduled for automated deletion 7 days post-review, retaining only a salted cryptographic hash to prevent banned duplicate accounts.
            </p>
            <p>
              <strong>PWA Offline Safety:</strong> Our Progressive Web App never caches authenticated biodatas, proposals, or private images on-device.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  )
}
