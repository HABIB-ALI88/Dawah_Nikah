import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AppShell } from '@/components/layout/AppShell'

export const Route = createFileRoute('/_app')({
  beforeLoad: ({ context }) => {
    if (!context.auth.user || !context.auth.account) {
      throw redirect({ to: '/auth/login' })
    }
    return { auth: context.auth }
  },
  component: ProtectedAppLayout,
})

function ProtectedAppLayout() {
  const { auth } = Route.useRouteContext()
  return (
    <AppShell auth={auth}>
      <Outlet />
    </AppShell>
  )
}
