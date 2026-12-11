import { createFileRoute } from '@tanstack/react-router'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { PublicPreviewSearch } from '@/components/matching/PublicPreviewSearch'
import { searchPublicSafePreviewsFn } from '@/features/matching/server'
import { useLanguage } from '@/lib/i18n/context'

export const Route = createFileRoute('/find-groom')({
  loader: () =>
    searchPublicSafePreviewsFn({
      data: { gender: 'groom', page: 1, pageSize: 12 },
    }),
  component: FindGroomPage,
})

function FindGroomPage() {
  const { auth } = Route.useRouteContext()
  const initial = Route.useLoaderData()
  const { lang } = useLanguage()

  return (
    <div className="flex min-h-screen flex-col bg-[#EAF3FC]/30">
      <SiteHeader auth={auth} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-6 space-y-1">
          <h1 className="text-2xl font-bold text-[#102C4E] sm:text-3xl">
            {lang === 'bn' ? 'পাত্র খুঁজুন (বাংলাদেশ)' : 'Find Groom — Verified Previews (Bangladesh)'}
          </h1>
          <p className="text-sm text-slate-600">
            {lang === 'bn'
              ? 'শুধুমাত্র অনুমোদিত ও ২১+ পাত্রদের গোপনীয়তা-সুরক্ষিত সংক্ষিপ্ত প্রিভিউ।'
              : 'Public-safe, anonymized summaries of moderated 21+ Muslim groom biodatas in Bangladesh.'}
          </p>
        </div>

        <PublicPreviewSearch
          gender="groom"
          initialItems={initial.items}
          initialTotal={initial.total}
          configured={initial.configured}
          onSearch={(filters) => searchPublicSafePreviewsFn({ data: filters })}
        />
      </main>
      <SiteFooter />
    </div>
  )
}
