import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { FieldWrapper, Input } from '@/components/ui/Input'
import { loginUserFn } from '@/features/auth/server'

export const Route = createFileRoute('/auth/login')({
  beforeLoad: ({ context }) => {
    if (context.auth.user) {
      throw redirect({ to: '/dashboard' })
    }
  },
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await loginUserFn({ data: { email, password } })
      if (res.role === 'moderator' || res.role === 'super_admin') {
        await navigate({ to: '/admin' })
      } else {
        await navigate({ to: '/dashboard' })
      }
      window.location.reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in')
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
          <CardContent className="space-y-5 p-7">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-[#102C4E]">Sign In</h1>
              <p className="text-sm text-slate-600">
                Access your Dawah Nikah biodata, proposals, or guardian portal.
              </p>
            </div>

            {error && <Alert tone="danger">{error}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FieldWrapper label="Email Address" htmlFor="login-email" required>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </FieldWrapper>

              <FieldWrapper label="Password" htmlFor="login-password" required>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </FieldWrapper>

              <div className="flex justify-end">
                <Link
                  to="/auth/forgot-password"
                  className="text-xs font-medium text-[#174A83] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" loading={loading} className="w-full">
                Sign In
              </Button>
            </form>

            <p className="text-center text-sm text-slate-600">
              New to Dawah Nikah?{' '}
              <Link to="/auth/register" className="font-semibold text-[#174A83] hover:underline">
                Create Free Account
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
