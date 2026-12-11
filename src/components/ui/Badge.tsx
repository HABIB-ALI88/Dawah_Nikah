import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'brand' | 'navy' | 'success' | 'warning' | 'danger' | 'neutral'
}

export function Badge({ className, tone = 'brand', ...props }: BadgeProps) {
  const tones = {
    brand: 'bg-[#EAF3FC] text-[#174A83] border-[#2867A8]/20',
    navy: 'bg-[#102C4E] text-white border-[#102C4E]',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-red-50 text-red-800 border-red-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
