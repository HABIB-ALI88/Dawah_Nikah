import { Link } from '@tanstack/react-router'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { useLanguage } from '@/lib/i18n/context'

export function SiteFooter() {
  const { lang } = useLanguage()

  return (
    <footer className="bg-[#102C4E] text-[#EAF3FC]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="space-y-3 md:col-span-2">
          <BrandLogo inverted />
          <p className="max-w-md text-sm leading-relaxed text-[#EAF3FC]/80">
            {lang === 'bn'
              ? 'দাওয়াহ নিকাহ — বাংলাদেশের মুসলিম পরিবারসমূহের জন্য সম্পূর্ণ বিনামূল্যে, অভিভাবক-সহায়িত ও গোপনীয়তা-সুরক্ষিত বিবাহ প্ল্যাটফর্ম। এটি দাওয়াহ মুভমেন্ট-এর প্রস্তাবিত উদ্যোগ (আনুষ্ঠানিক অনুমোদন সাপেক্ষে)।'
              : 'Dawah Nikah is a 100% free, privacy-first, guardian-assisted Muslim matrimonial platform exclusively for Bangladesh. Proposed initiative under Dawah Movement, subject to formal organizational authorization.'}
          </p>
          <p className="text-xs font-medium text-amber-200">
            {lang === 'bn'
              ? 'সতর্কতা: দাওয়াহ নিকাহ কখনোই কোনো নিবন্ধন বা যোগাযোগের জন্য ফি নেয় না।'
              : 'Anti-Scam Notice: Dawah Nikah never charges fees or commissions for registration or contact access.'}
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-white">
            {lang === 'bn' ? 'প্ল্যাটফর্ম' : 'Platform'}
          </p>
          <ul className="space-y-2 text-[#EAF3FC]/80">
            <li>
              <Link to="/find-bride" className="hover:text-white">
                {lang === 'bn' ? 'পাত্রী খুঁজুন' : 'Find Bride'}
              </Link>
            </li>
            <li>
              <Link to="/find-groom" className="hover:text-white">
                {lang === 'bn' ? 'পাত্র খুঁজুন' : 'Find Groom'}
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" className="hover:text-white">
                {lang === 'bn' ? 'কার্যপ্রণালী' : 'How It Works'}
              </Link>
            </li>
            <li>
              <Link to="/dawah-movement" className="hover:text-white">
                {lang === 'bn' ? 'দাওয়াহ মুভমেন্ট' : 'About Dawah Movement'}
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-white">
            {lang === 'bn' ? 'নীতিমালা ও সহায়তা' : 'Trust & Policies'}
          </p>
          <ul className="space-y-2 text-[#EAF3FC]/80">
            <li>
              <Link to="/guidelines" className="hover:text-white">
                {lang === 'bn' ? 'নিকাহ নির্দেশিকা' : 'Islamic Guidelines'}
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-white">
                {lang === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-white">
                {lang === 'bn' ? 'শর্তাবলী' : 'Terms & Conditions'}
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white">
                {lang === 'bn' ? 'যোগাযোগ' : 'Contact'}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-[#EAF3FC]/70">
        © {new Date().getFullYear()} Dawah Nikah (Proposed Initiative under Dawah Movement) • Bangladesh Only • Strictly 18+ Bride / 21+ Groom
      </div>
    </footer>
  )
}
