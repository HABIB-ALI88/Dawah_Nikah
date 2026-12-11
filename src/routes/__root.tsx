import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/hind-siliguri/400.css'
import '@fontsource/hind-siliguri/500.css'
import '@fontsource/hind-siliguri/600.css'
import '@fontsource/hind-siliguri/700.css'
import appCss from '../styles/app.css?url'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
} from '@tanstack/react-router'
import { useEffect, useState, type ReactNode } from 'react'
import { getAuthContextFn } from '@/features/auth/server'
import { LanguageProvider } from '@/lib/i18n/context'

export interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  beforeLoad: async () => {
    const auth = await getAuthContextFn()
    return { auth }
  },
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, viewport-fit=cover',
      },
      { name: 'theme-color', content: '#174A83' },
      {
        title: 'Dawah Nikah — Free Privacy-First Muslim Matrimony for Bangladesh',
      },
      {
        name: 'description',
        content:
          'Dawah Nikah is a 100% free, guardian-assisted, privacy-first Muslim matrimonial platform exclusively for Bangladesh (proposed initiative under Dawah Movement).',
      },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'icon', type: 'image/svg+xml', href: '/icons/icon.svg' },
      { rel: 'apple-touch-icon', href: '/icons/icon-192.png' },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundPage,
})

function RootComponent() {
  const { auth } = Route.useRouteContext()
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, retry: 1 },
        },
      }),
  )

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      import.meta.env.PROD
    ) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Silent fallback if SW registration is blocked by browser settings
      })
    }
  }, [])

  return (
    <RootDocument>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider initialLang={auth.account?.preferred_language ?? 'en'}>
          <Outlet />
        </LanguageProvider>
      </QueryClientProvider>
    </RootDocument>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#EAF3FC] px-4 text-center">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#174A83]">
          404 • Not Found
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#102C4E]">Page Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you requested does not exist or has been moved.
        </p>
        <a
          href="/"
          className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#174A83] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2867A8]"
        >
          Return Home
        </a>
      </div>
    </div>
  )
}
