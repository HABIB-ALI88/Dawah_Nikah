import { Info } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/context'

export function InitiativeBanner() {
  const { t } = useLanguage()
  return (
    <div className="bg-[#102C4E] px-4 py-2 text-center text-xs text-[#EAF3FC]">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#EAF3FC]" />
        <p>{t.initiativeBanner}</p>
      </div>
    </div>
  )
}
