import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { FieldWrapper, Input, Select } from '@/components/ui/Input'
import { registerUserFn } from '@/features/auth/server'
import { formatUserError } from '@/lib/validation/errors'
import { registerSchema } from '@/lib/validation/schemas'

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

    const clientCheck = registerSchema.safeParse({
      email,
      password,
      intendedRole,
      isMuslimAttested,
      isBangladeshEligible,
      acceptedTerms,
      preferredLanguage: 'bn',
    })

    if (!clientCheck.success) {
      setError(formatUserError(clientCheck.error))
      return
    }

    setLoading(true)
    try {
      const res = await registerUserFn({
        data: clientCheck.data,
      })

      if (res.needsEmailConfirmation) {
        setSuccessMsg(
          'নিবন্ধন সফল হয়েছে! লগইন করার আগে অনুগ্রহ করে আপনার ইমেইল ইনবক্স চেক করে ইমেইল যাচাই করুন।',
        )
      } else {
        await navigate({ to: '/onboarding' })
        window.location.reload()
      }
    } catch (err) {
      setError(formatUserError(err, 'নিবন্ধন সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'))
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
                বিনামূল্যে অ্যাকাউন্ট তৈরি করুন
              </h1>
              <p className="text-sm text-slate-600">
                বাংলাদেশের মুসলিমদের জন্য ১০০% বিনামূল্যে, গোপনীয়তা-সুরক্ষিত বিবাহ প্ল্যাটফর্ম।
              </p>
            </div>

            {error && <Alert tone="danger">{error}</Alert>}
            {successMsg && <Alert tone="success">{successMsg}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FieldWrapper label="আপনি কোন ভূমিকায় নিবন্ধন করছেন" htmlFor="reg-role" required>
                <Select
                  id="reg-role"
                  value={intendedRole}
                  onChange={(e) => setIntendedRole(e.target.value as 'candidate' | 'guardian')}
                >
                  <option value="candidate">পাত্র / পাত্রী (নিজের জন্য)</option>
                  <option value="guardian">অভিভাবক / ওয়ালি (পরিবারের সদস্যের জন্য)</option>
                </Select>
              </FieldWrapper>

              <FieldWrapper label="ইমেইল ঠিকানা" htmlFor="reg-email" required>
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
                label="পাসওয়ার্ড"
                htmlFor="reg-password"
                hint="কমপক্ষে ১০ অক্ষর: একটি বড় হাতের অক্ষর (A-Z), একটি ছোট হাতের অক্ষর (a-z) এবং একটি সংখ্যা (0-9) থাকতে হবে।"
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
                    আমি নিশ্চিত করছি যে এই অ্যাকাউন্টটি শুধুমাত্র বৈধ <strong>ইসলামী বিবাহ (নিকাহ)</strong>-এর উদ্দেশ্যে।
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
                    আমি বাংলাদেশের নাগরিক/বাসিন্দা এবং বিবাহের আইনি বয়স (<strong>পাত্র ২১+, পাত্রী ১৮+</strong>) পূর্ণ করেছি।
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
                    আমি{' '}
                    <Link to="/privacy" className="font-semibold text-[#174A83] underline">
                      গোপনীয়তা নীতি
                    </Link>{' '}
                    এবং{' '}
                    <Link to="/terms" className="font-semibold text-[#174A83] underline">
                      শর্তাবলী
                    </Link>{' '}
                    মেনে নিচ্ছি।
                  </span>
                </label>
              </div>

              <Button type="submit" loading={loading} className="w-full">
                বিনামূল্যে নিবন্ধন করুন
              </Button>
            </form>

            <p className="text-center text-sm text-slate-600">
              ইতিমধ্যেই অ্যাকাউন্ট আছে?{' '}
              <Link to="/auth/login" className="font-semibold text-[#174A83] hover:underline">
                লগইন করুন
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
