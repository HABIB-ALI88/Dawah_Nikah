import { createFileRoute } from '@tanstack/react-router'
import { getPublicEnv } from '@/lib/env'

export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: async () => {
        const env = getPublicEnv()
        return Response.json(
          {
            status: 'ok',
            service: 'dawah-nikah',
            supabaseConfigured: env.isConfigured,
            timestamp: new Date().toISOString(),
          },
          { status: 200 },
        )
      },
    },
  },
})
