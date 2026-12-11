import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AdminShell } from '@/components/layout/AdminShell'

export const Route = createFileRoute('/_admin')({
  beforeLoad: ({ context }) => {
    const account = context.auth.account
    if (!context.auth.user || !account) {
      throw redirect({ to: '/auth/login' })
    }
    if (account.role !== 'moderator' && account.role !== 'super_admin') {
      throw redirect({ to: '/dashboard' })
    }
    if (account.account_status !== 'active') {
      throw redirect({ to: '/dashboard' })
    }
    return { auth: context.auth }
  },
  component: AdminLayout,
})

function AdminLayout() {
  const { auth } = Route.useRouteContext()
  return (
    <AdminShell role={auth.account?.role ?? 'moderator'}>
      <Outlet />
    </AdminShell>
  )
}
