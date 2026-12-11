import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { FieldWrapper, Input, Select } from '@/components/ui/Input'
import { registerUserFn } from '@/features/auth/server'
import { useLanguage } from '@/lib/i18n/context'

export const Route = createFileRoute('/auth/register')({
  beforeLoad: ({ context }) => {
    if (context.auth.user) {
      throw redirect({ to: '/dashboard' })
    }
  },
  component: RegisterPage,
})

function RegisterPage() {
  const navigate = useNavigate()
  const { lang } = useLanguage()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [intendedRole, setIntendedRole] = useState<'candidate' | 'guardian'>('candidate')
  const [isMuslimAttested, setIsMuslimAttested] = useState(false)
  const [isBangladeshEligible, setIsBangladeshEligible] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    if (!isMuslimAttested || !isBangladeshEligible || !acceptedTerms) {
      setError('All eligibility attestations and legal terms must be accepted.')
      return
    }

    setLoading(true)
    try {
      const res = await registerUserFn({
        data: {
          email,
          password,
          intendedRole,
          isMuslimAttested: true,
          isBangladeshEligible: true,
          acceptedTerms: true,
          preferredLanguage: lang,
        },
      })

      if (res.needsEmailConfirmation) {
        setSuccessMsg(
          'Registration successful! Please check your email inbox to verify your email address before signing in.',
        )
      } else {
        await navigate({ to: '/onboarding' })
        window.location.reload()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#EAF3FC]/50 px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex justify-center">
          <Link to="/">
            <BrandLogo />
          </Link>
        </div>

        <Card>
          <CardContent className="space-y-5 p-7">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-[#102C4E]">
                Create Free Account
              </h1>
              <p className="text-sm text-slate-600">
                100% free Muslim matrimony for Bangladesh. Zero fees, strict privacy.
              </p>
            </div>

            {error && <Alert tone="danger">{error}</Alert>}
            {successMsg && <Alert tone="success">{successMsg}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FieldWrapper label="I am registering as" htmlFor="reg-role" required>
                <Select
                  id="reg-role"
                  value={intendedRole}
                  onChange={(e) => setIntendedRole(e.target.value as 'candidate' | 'guardian')}
                >
                  <option value="candidate">Candidate (Bride / Groom seeking Nikah)</option>
                  <option value="guardian">Guardian / Wali (Parent or Family Representative)</option>
                </Select>
              </FieldWrapper>

              <FieldWrapper label="Email Address" htmlFor="reg-email" required>
                <Input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </FieldWrapper>

              <FieldWrapper
                label="Password"
                htmlFor="reg-password"
                hint="Minimum 10 characters with uppercase, lowercase, and a number."
                required
              >
                <Input
                  id="reg-password"
                  type="password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </FieldWrapper>

              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-[#EAF3FC]/50 p-4 text-xs text-slate-700">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isMuslimAttested}
                    onChange={(e) => setIsMuslimAttested(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#174A83]"
                  />
                  <span>
                    I attest that this account is strictly for lawful <strong>Muslim matrimony (Nikah)</strong>.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBangladeshEligible}
                    onChange={(e) => setIsBangladeshEligible(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#174A83]"
                  />
                  <span>
                    I confirm Bangladesh eligibility and legal marriage age (<strong>Groom 21+, Bride 18+</strong>). No underage registrations are permitted.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#174A83]"
                  />
                  <span>
                    I accept the{' '}
                    <Link to="/privacy" className="font-semibold text-[#174A83] underline">
                      Privacy Policy
                    </Link>{' '}
                    and{' '}
                    <Link to="/terms" className="font-semibold text-[#174A83] underline">
                      Terms & Conditions
                    </Link>
                    .
                  </span>
                </label>
              </div>

              <Button type="submit" loading={loading} className="w-full">
                Create Free Account
              </Button>
            </form>

            <p className="text-center text-sm text-slate-600">
              Already registered?{' '}
              <Link to="/auth/login" className="font-semibold text-[#174A83] hover:underline">
                Sign In
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
