import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Card, CardContent } from '@/components/ui/Card'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'

export const Route = createFileRoute('/auth/callback')({
  component: AuthCallbackPage,
})

function AuthCallbackPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  useEffect(() => {
    const run = async () => {
      try {
        const params = new URLSearchParams(window.location.search)
        const code = params.get('code')
        const supabase = getSupabaseBrowserClient()

        if (code) {
          const { error: exchErr } = await supabase.auth.exchangeCodeForSession(code)
          if (exchErr) throw exchErr
        }

        await navigate({ to: '/dashboard' })
        window.location.reload()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Email verification callback failed')
      }
    }

    void run()
  }, [navigate])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EAF3FC]/50 px-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center space-y-3">
          <h1 className="text-lg font-bold text-[#102C4E]">Completing Authentication</h1>
          {error ? (
            <Alert tone="danger">{error}</Alert>
          ) : (
            <p className="text-sm text-slate-600">Verifying your session securely...</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
