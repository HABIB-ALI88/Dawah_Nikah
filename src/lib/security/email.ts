import { getServerEnv } from '@/lib/env'

interface SendEmailInput {
  to: string
  subject: string
  html: string
}

/**
 * Sends transactional notification emails via Resend when configured.
 * In-app notifications remain authoritative in PostgreSQL `notifications` table.
 */
export async function sendTransactionalEmail(input: SendEmailInput): Promise<boolean> {
  const { resendApiKey, emailFrom } = getServerEnv()
  if (!resendApiKey) {
    return false
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: emailFrom,
        to: [input.to],
        subject: input.subject,
        html: input.html,
      }),
    })
    return response.ok
  } catch (err) {
    console.error('[email] transactional email error:', err)
    return false
  }
}
