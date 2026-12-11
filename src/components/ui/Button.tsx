import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      'bg-[#174A83] text-white hover:bg-[#2867A8] focus-visible:ring-[#2867A8] shadow-sm',
    secondary:
      'bg-[#EAF3FC] text-[#102C4E] hover:bg-[#d8e9fa] focus-visible:ring-[#2867A8]',
    outline:
      'border border-[#174A83]/30 bg-white text-[#102C4E] hover:bg-[#EAF3FC]/60 focus-visible:ring-[#2867A8]',
    ghost: 'text-[#102C4E] hover:bg-[#EAF3FC]/70 focus-visible:ring-[#2867A8]',
    danger: 'bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-600',
  }

  const sizes = {
    sm: 'min-h-[36px] px-3 py-1.5 text-sm',
    md: 'min-h-[44px] px-4 py-2.5 text-sm',
    lg: 'min-h-[48px] px-6 py-3 text-base',
  }

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer',
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  )
}
