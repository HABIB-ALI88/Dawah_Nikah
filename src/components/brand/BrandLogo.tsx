import { ShieldCheck } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/context'

export function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  const { t } = useLanguage()
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
          inverted ? 'bg-[#EAF3FC] text-[#102C4E]' : 'bg-[#174A83] text-white'
        }`}
      >
        <ShieldCheck className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`text-base font-bold tracking-tight ${
            inverted ? 'text-white' : 'text-[#102C4E]'
          }`}
        >
          {t.brandName}
        </span>
        <span
          className={`text-[10px] font-medium uppercase tracking-wider ${
            inverted ? 'text-[#EAF3FC]/80' : 'text-[#2867A8]'
          }`}
        >
          Bangladesh • Free
        </span>
      </span>
    </span>
  )
}
