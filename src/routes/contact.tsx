import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { FieldWrapper, Input, Textarea } from '@/components/ui/Input'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'

export const Route = createFileRoute('/contact')({
  component: ContactPage,
})

function ContactPage() {
  const { auth } = Route.useRouteContext()
  const [submitted, setSubmitted] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-[#EAF3FC]/30">
      <SiteHeader auth={auth} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-[#102C4E]">Contact & Support</h1>
          <p className="text-sm text-slate-600">
            Reach out for moderation questions, organizational authorization inquiries, or safety reports.
          </p>
        </div>

        {submitted && (
          <Alert tone="success" title="Inquiry Recorded">
            Thank you. Once organizational support channels are finalized under Dawah Movement authorization, inquiries will be routed directly to the moderation desk. For logged-in safety reports, please use the in-app Report action.
          </Alert>
        )}

        <Card>
          <CardContent>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                setSubmitted(true)
              }}
            >
              <FieldWrapper label="Your Name" required>
                <Input required placeholder="Enter your name" />
              </FieldWrapper>
              <FieldWrapper label="Email Address" required>
                <Input type="email" required placeholder="you@example.com" />
              </FieldWrapper>
              <FieldWrapper label="Subject" required>
                <Input required placeholder="Moderation / Safety / General Inquiry" />
              </FieldWrapper>
              <FieldWrapper label="Message" required>
                <Textarea rows={4} required placeholder="Describe your inquiry without sharing sensitive NID photos..." />
              </FieldWrapper>
              <Button type="submit">Send Message</Button>
            </form>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  )
}
