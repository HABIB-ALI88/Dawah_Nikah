import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, BookOpen, Search } from 'lucide-react'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Button } from '@/components/ui/Button'
import { useLanguage } from '@/lib/i18n/context'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const { auth } = Route.useRouteContext()
  const { t } = useLanguage()

  const steps = [
    {
      step: '০১',
      title: 'বিনামূল্যে নিবন্ধন',
      desc: 'পাত্র, পাত্রী অথবা অভিভাবক হিসেবে সহজেই অ্যাকাউন্ট খুলুন।',
    },
    {
      step: '০২',
      title: 'বায়োডাটা ও যাচাই',
      desc: 'আপনার তথ্য যুক্ত করুন এবং নিরাপদ পরিচয় যাচাই সম্পন্ন করুন।',
    },
    {
      step: '০৩',
      title: 'শালীন নিকাহ প্রস্তাব',
      desc: 'অভিভাবকের সম্মতিতে মর্যাদাপূর্ণভাবে যোগাযোগ শুরু করুন।',
    },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader auth={auth} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#102C4E] via-[#174A83] to-[#2867A8] text-white">
          <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:py-28">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight">
              পবিত্র নিকাহর মাধ্যমে গড়ে উঠুক
              <span className="block text-[#EAF3FC] mt-1">সুস্থ ও সুন্দর মুসলিম পরিবার</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#EAF3FC]/90 sm:text-lg">
              বাংলাদেশের মুসলিমদের জন্য সম্পূর্ণ বিনামূল্যে, অভিভাবক-সহায়িত ও গোপনীয়তা-সুরক্ষিত বিবাহ প্ল্যাটফর্ম।
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Link to="/auth/register">
                <Button size="lg" className="bg-white text-[#102C4E] hover:bg-[#EAF3FC] px-7">
                  বায়োডাটা তৈরি করুন
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/find-bride">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 bg-transparent text-white hover:bg-white/10"
                >
                  <Search className="h-4 w-4" />
                  {t.nav.findBride}
                </Button>
              </Link>
              <Link to="/find-groom">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 bg-transparent text-white hover:bg-white/10"
                >
                  <Search className="h-4 w-4" />
                  {t.nav.findGroom}
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Quran & Sahih Hadith Quote Section */}
        <section className="bg-[#EAF3FC]/55 py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="mb-10 text-center space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#174A83]">
                <BookOpen className="h-4 w-4" />
                কুরআন ও সহিহ হাদিসের আলোকে বিবাহ
              </span>
              <h2 className="text-2xl font-bold text-[#102C4E] sm:text-3xl">
                দাম্পত্য জীবনের পবিত্র ভিত্তি
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Quranic Ayah */}
              <div className="rounded-2xl border border-[#174A83]/15 bg-white p-7 shadow-xs flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <p
                    dir="rtl"
                    lang="ar"
                    className="text-right text-xl leading-loose font-semibold text-[#102C4E]"
                  >
                    وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً
                  </p>
                  <p className="text-sm leading-relaxed text-slate-700">
                    “আর তাঁর নিদর্শনাবলির মধ্যে রয়েছে যে, তিনি তোমাদের জন্য তোমাদের মধ্য থেকেই তোমাদের জীবনসঙ্গিনী সৃষ্টি করেছেন, যাতে তোমরা তাদের কাছে প্রশান্তি লাভ করতে পারো এবং তিনি তোমাদের মধ্যে ভালোবাসা ও দয়া সৃষ্টি করেছেন।”
                  </p>
                </div>
                <p className="text-xs font-semibold text-[#174A83]">
                  — সূরা আর-রূম (৩০:২১)
                </p>
              </div>

              {/* Sahih Hadith */}
              <div className="rounded-2xl border border-[#174A83]/15 bg-white p-7 shadow-xs flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <p
                    dir="rtl"
                    lang="ar"
                    className="text-right text-xl leading-loose font-semibold text-[#102C4E]"
                  >
                    تُنْكَحُ الْمَرْأَةُ لِأَرْبَعٍ: لِمَالِهَا، وَلِحَسَبِهَا، وَلِجَمَالِهَا، وَلِدِينِهَا، فَاظْفَرْ بِذَاتِ الدِّينِ تَرِبَتْ يَدَاكَ
                  </p>
                  <p className="text-sm leading-relaxed text-slate-700">
                    “নারীকে চারটি কারণে বিবাহ করা হয়—তার সম্পদ, তার বংশমর্যাদা, তার সৌন্দর্য এবং তার দ্বীনদারির জন্য। সুতরাং তুমি দ্বীনদারিকেই প্রাধান্য দাও, তবেই তুমি সফলকাম হবে।”
                  </p>
                </div>
                <p className="text-xs font-semibold text-[#174A83]">
                  — সহিহ বুখারি (৫০৯০), সহিহ মুসলিম (১৪৬৬)
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Concise About Dawah Nikah */}
        <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-[#102C4E] sm:text-3xl">
            দাওয়াহ নিকাহ সম্পর্কে
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            দাওয়াহ নিকাহ বাংলাদেশের মুসলিম পরিবারসমূহের জন্য একটি সম্পূর্ণ বিনামূল্যের, অলাভজনক ও
            গোপনীয়তা-সুরক্ষিত বিবাহ প্ল্যাটফর্ম। পর্দা, অভিভাবকের অংশগ্রহণ এবং ইসলামী মূল্যবোধ
            বজায় রেখে দ্বীনদার জীবনসঙ্গী খুঁজতে সহায়তা করাই আমাদের মূল লক্ষ্য।
          </p>
        </section>

        {/* How It Works */}
        <section className="border-t border-slate-100 bg-[#EAF3FC]/35 py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold text-[#102C4E] sm:text-3xl">
                কীভাবে কাজ করে
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {steps.map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center space-y-2.5"
                >
                  <span className="font-mono-code inline-block rounded-lg bg-[#EAF3FC] px-3 py-1 text-xs font-bold text-[#174A83]">
                    {s.step}
                  </span>
                  <h3 className="text-base font-bold text-[#102C4E]">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-r from-[#102C4E] to-[#174A83] px-6 py-12 text-center text-white sm:px-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              আজই আপনার পবিত্র নিকাহর যাত্রা শুরু করুন
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#EAF3FC]/90 sm:text-base">
              সম্পূর্ণ বিনামূল্যে আপনার বায়োডাটা তৈরি করুন এবং অভিভাবকের তত্ত্বাবধানে উপযুক্ত জীবনসঙ্গী খুঁজুন।
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/auth/register">
                <Button size="lg" className="bg-white text-[#102C4E] hover:bg-[#EAF3FC] px-7">
                  বিনামূল্যে নিবন্ধন করুন
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/how-it-works">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 bg-transparent text-white hover:bg-white/10"
                >
                  বিস্তারিত জানুন
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
