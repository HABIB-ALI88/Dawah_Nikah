import { createFileRoute } from '@tanstack/react-router'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { PublicPreviewSearch } from '@/components/matching/PublicPreviewSearch'
import { searchPublicSafePreviewsFn } from '@/features/matching/server'
import { useLanguage } from '@/lib/i18n/context'

export const Route = createFileRoute('/find-bride')({
  loader: () =>
    searchPublicSafePreviewsFn({
      data: { gender: 'bride', page: 1, pageSize: 12 },
    }),
  component: FindBridePage,
})

function FindBridePage() {
  const { auth } = Route.useRouteContext()
  const initial = Route.useLoaderData()
  const { lang } = useLanguage()

  return (
    <div className="flex min-h-screen flex-col bg-[#EAF3FC]/30">
      <SiteHeader auth={auth} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-6 space-y-1">
          <h1 className="text-2xl font-bold text-[#102C4E] sm:text-3xl">
            {lang === 'bn' ? 'পাত্রী খুঁজুন (বাংলাদেশ)' : 'Find Bride — Verified Previews (Bangladesh)'}
          </h1>
          <p className="text-sm text-slate-600">
            {lang === 'bn'
              ? 'শুধুমাত্র অনুমোদিত ও ১৮+ পাত্রীদের গোপনীয়তা-সুরক্ষিত সংক্ষিপ্ত প্রিভিউ।'
              : 'Public-safe, anonymized summaries of moderated 18+ Muslim bride biodatas in Bangladesh.'}
          </p>
        </div>

        <PublicPreviewSearch
          gender="bride"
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
