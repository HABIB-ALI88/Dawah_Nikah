import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AlertProps {
  tone?: 'info' | 'success' | 'warning' | 'danger'
  title?: string
  children: ReactNode
  className?: string
}

export function Alert({ tone = 'info', title, children, className }: AlertProps) {
  const styles = {
    info: 'border-[#2867A8]/25 bg-[#EAF3FC] text-[#102C4E]',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
    danger: 'border-red-200 bg-red-50 text-red-900',
  }

  const icons = {
    info: <Info className="h-5 w-5 shrink-0 text-[#174A83]" />,
    success: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />,
    warning: <AlertCircle className="h-5 w-5 shrink-0 text-amber-700" />,
    danger: <ShieldAlert className="h-5 w-5 shrink-0 text-red-700" />,
  }

  return (
    <div
      role="status"
      className={cn('flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm', styles[tone], className)}
    >
      {icons[tone]}
      <div className="space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  )
}
