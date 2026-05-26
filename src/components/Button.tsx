import { ComponentPropsWithoutRef, forwardRef } from 'react'

export type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  /** Optional variant – default is "primary" */
  variant?: 'primary' | 'secondary' | 'danger'
}

/**
 * Centralised button component that enforces consistent padding, border radius,
 * typography, transition and focus styling across the app.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { children, variant = 'primary', className = '', ...rest },
  ref,
) {
  const base = 'rounded-md px-4 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2'
  const variantClasses: Record<string, string> = {
    primary: 'bg-ally-accent text-ally-bg hover:opacity-90',
    secondary: 'bg-ally-surface0 text-ally-muted border border-ally-border hover:bg-ally-elevated',
    danger: 'bg-ally-error text-ally-bg hover:bg-ally-error/90',
  }
  return (
    <button ref={ref} className={`${base} ${variantClasses[variant]} ${className}`} {...rest}>
      {children}
    </button>
  )
})
