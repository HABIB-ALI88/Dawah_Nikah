import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { FieldWrapper, Input } from '@/components/ui/Input'
import { requestPasswordResetFn } from '@/features/auth/server'

export const Route = createFileRoute('/auth/forgot-password')({
  component: ForgotPasswordPage,
})

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await requestPasswordResetFn({ data: { email } })
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#EAF3FC]/50 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Link to="/">
            <BrandLogo />
          </Link>
        </div>
        <Card>
          <CardContent className="space-y-4 p-7">
            <h1 className="text-xl font-bold text-[#102C4E]">Reset Password</h1>
            <p className="text-sm text-slate-600">
              Enter your registered email address to receive a password recovery link.
            </p>

            {error && <Alert tone="danger">{error}</Alert>}
            {sent && (
              <Alert tone="success">
                If an account exists for that email, a reset link has been sent.
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FieldWrapper label="Email Address" required>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </FieldWrapper>
              <Button type="submit" loading={loading} className="w-full">
                Send Reset Link
              </Button>
            </form>

            <div className="text-center">
              <Link to="/auth/login" className="text-xs font-medium text-[#174A83] hover:underline">
                Back to Sign In
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
