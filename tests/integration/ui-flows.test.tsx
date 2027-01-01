import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { InitiativeBanner } from '@/components/brand/InitiativeBanner'
import { LanguageProvider } from '@/lib/i18n/context'
import { Alert } from '@/components/ui/Alert'

describe('UI Components & Brand Compliance', () => {
  it('renders Dawah Nikah brand logo and proposed initiative banner in Bangla', () => {
    render(
      <LanguageProvider initialLang="bn">
        <InitiativeBanner />
        <BrandLogo />
      </LanguageProvider>,
    )

    expect(screen.getByText(/দাওয়াহ মুভমেন্ট-এর প্রস্তাবিত উদ্যোগ/)).toBeInTheDocument()
    expect(screen.getByText('দাওয়াহ নিকাহ')).toBeInTheDocument()
  })

  it('renders Bengali initiative banner when language is bn', () => {
    render(
      <LanguageProvider initialLang="bn">
        <InitiativeBanner />
      </LanguageProvider>,
    )

    expect(screen.getByText(/দাওয়াহ মুভমেন্ট-এর প্রস্তাবিত উদ্যোগ/)).toBeInTheDocument()
  })

  it('renders accessible status alert', () => {
    render(
      <Alert tone="warning" title="Verification Needed">
        Please verify your NID.
      </Alert>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Verification Needed')
  })
})
