import { Link } from '@tanstack/react-router'
import { BrandLogo } from '@/components/brand/BrandLogo'

export function SiteFooter() {
  return (
    <footer className="bg-[#102C4E] text-[#EAF3FC]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="space-y-3 md:col-span-2">
          <BrandLogo inverted />
          <div className="flex items-start gap-3 pt-1">
            <img
              src="/assest/Dawah_movment.png"
              alt="Dawah Movement"
              className="h-10 w-auto shrink-0 rounded-md bg-white/95 p-1 object-contain"
            />
            <p className="max-w-md text-sm leading-relaxed text-[#EAF3FC]/80">
              দাওয়াহ নিকাহ — বাংলাদেশের মুসলিম পরিবারসমূহের জন্য সম্পূর্ণ বিনামূল্যে, অভিভাবক-সহায়িত ও
              গোপনীয়তা-সুরক্ষিত বিবাহ প্ল্যাটফর্ম। এটি দাওয়াহ মুভমেন্ট-এর প্রস্তাবিত উদ্যোগ
              (আনুষ্ঠানিক অনুমোদন সাপেক্ষে)।
            </p>
          </div>
          <p className="text-xs font-medium text-amber-200">
            সতর্কতা: দাওয়াহ নিকাহ কখনোই কোনো নিবন্ধন বা যোগাযোগের জন্য ফি নেয় না।
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-white">প্ল্যাটফর্ম</p>
          <ul className="space-y-2 text-[#EAF3FC]/80">
            <li>
              <Link to="/find-bride" className="hover:text-white">
                পাত্রী খুঁজুন
              </Link>
            </li>
            <li>
              <Link to="/find-groom" className="hover:text-white">
                পাত্র খুঁজুন
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" className="hover:text-white">
                কার্যপ্রণালী
              </Link>
            </li>
            <li>
              <Link to="/dawah-movement" className="hover:text-white">
                দাওয়াহ মুভমেন্ট
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-white">নীতিমালা ও সহায়তা</p>
          <ul className="space-y-2 text-[#EAF3FC]/80">
            <li>
              <Link to="/guidelines" className="hover:text-white">
                নিকাহ নির্দেশিকা
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-white">
                গোপনীয়তা নীতি
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-white">
                শর্তাবলী
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white">
                যোগাযোগ
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-[#EAF3FC]/70">
        © {new Date().getFullYear()} দাওয়াহ নিকাহ (দাওয়াহ মুভমেন্ট-এর প্রস্তাবিত উদ্যোগ) • শুধুমাত্র বাংলাদেশ
      </div>
    </footer>
  )
}
