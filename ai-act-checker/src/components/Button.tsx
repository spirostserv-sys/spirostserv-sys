import type { ComponentProps } from 'react'

const VARIANTS = {
  primary: 'bg-ink text-page hover:opacity-90',
  secondary: 'border border-line-strong text-ink hover:bg-raised',
  quiet: 'text-muted hover:text-ink hover:bg-raised',
}

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof VARIANTS
}

export function Button({ variant = 'secondary', className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
