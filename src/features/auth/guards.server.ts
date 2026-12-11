import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { AccountRecord } from '@/lib/types/database'

export async function requireAuthenticatedContext(): Promise<{
  user: { id: string; email: string }
  account: AccountRecord
}> {
  const supabase = getSupabaseServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Error('Authentication required')
  }

  const { data: account, error: accErr } = await supabase
    .from('accounts')
    .select('*')
    .eq('id', user.id)
    .single<AccountRecord>()

  if (accErr || !account) {
    throw new Error('Account record not found')
  }

  if (account.account_status === 'banned' || account.account_status === 'suspended') {
    throw new Error('Your account is currently suspended or restricted')
  }

  return { user: { id: user.id, email: user.email ?? '' }, account }
}

export async function requireStaffContext() {
  const ctx = await requireAuthenticatedContext()
  if (ctx.account.role !== 'moderator' && ctx.account.role !== 'super_admin') {
    throw new Error('Moderator or administrator privileges required')
  }
  if (ctx.account.account_status !== 'active') {
    throw new Error('Staff account is not active')
  }
  return ctx
}
