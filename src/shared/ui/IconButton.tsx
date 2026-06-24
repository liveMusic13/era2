import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/shared/lib'

export type IconButtonSize = 'sm' | 'md'

const sizeClasses: Record<IconButtonSize, string> = {
  sm: 'h-8 w-8 [&_svg]:size-4',
  md: 'h-10 w-10 [&_svg]:size-5',
}

export interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: IconButtonSize
  /** Required for a11y — icon-only buttons must be labelled. */
  'aria-label': string
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, size = 'md', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center rounded-lg text-muted-foreground',
          'transition-colors hover:bg-secondary hover:text-foreground',
          'outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'disabled:pointer-events-none disabled:opacity-50',
          sizeClasses[size],
          className,
        )}
        {...props}
      />
    )
  },
)
IconButton.displayName = 'IconButton'
