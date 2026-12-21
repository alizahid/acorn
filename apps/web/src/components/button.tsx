import { SpinnerBallIcon } from '@phosphor-icons/react/dist/ssr'
import { cn } from 'cn'
import Link from 'next/link'
import { type ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
  disabled?: boolean
  href?: string
  loading?: boolean
  onClick?: () => void
}

export function Button({
  children,
  className,
  disabled,
  href,
  loading,
  onClick,
}: Props) {
  const Component = href ? Link : 'button'

  return (
    <Component
      className={cn(
        'bg-accent-a9 text-accent-contrast enabled:hover:bg-accent-a10 focus-visible:outline-accent-a7 flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 font-medium outline-offset-2 focus-visible:outline-2',
        loading && 'cursor-progress',
        className,
      )}
      disabled={disabled || loading}
      href={href!}
      onClick={onClick}
      type="button"
    >
      {children}

      {loading ? (
        <SpinnerBallIcon className="size-[1lh] animate-spin" weight="fill" />
      ) : null}
    </Component>
  )
}
