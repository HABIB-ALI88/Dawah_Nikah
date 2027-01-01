import { useLanguage } from '@/lib/i18n/context'

export function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  const { t } = useLanguage()
  return (
    <span className="inline-flex items-center gap-2.5">
      <img
        src="/assest/logo.png"
        alt={t.brandName}
        className="h-9 w-auto shrink-0 rounded-lg object-contain"
      />
      <span className="flex flex-col leading-tight">
        <span
          className={`text-base font-bold tracking-tight ${
            inverted ? 'text-white' : 'text-[#102C4E]'
          }`}
        >
          {t.brandName}
        </span>
        <span
          className={`text-[10px] font-medium tracking-wider ${
            inverted ? 'text-[#EAF3FC]/80' : 'text-[#2867A8]'
          }`}
        >
          বাংলাদেশ • বিনামূল্যে
        </span>
      </span>
    </span>
  )
}
