import { Globe } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/context'

export function LanguageSwitcher({ inverted = false }: { inverted?: boolean }) {
  const { lang, setLang } = useLanguage()

  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
      aria-label="Switch language"
      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
        inverted
          ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
          : 'border-slate-200 bg-white text-[#102C4E] hover:bg-[#EAF3FC]'
      }`}
    >
      <Globe className="h-3.5 w-3.5" />
      <span>{lang === 'en' ? 'বাংলা' : 'English'}</span>
    </button>
  )
}
