'use client'

import { cn } from '@/lib/utils'

interface WidgetCardProps {
  title: string
  icon?: React.ReactNode
  actions?: React.ReactNode
  children: React.ReactNode
  className?: string
  noPadding?: boolean
}

export function WidgetCard({
  title,
  icon,
  actions,
  children,
  className,
  noPadding = false,
}: WidgetCardProps) {
  return (
    <div className={cn('widget-card group', className)}>
      {/* Widget Header */}
      <div className="widget-header">
        <div className="flex items-center gap-2">
          {icon && (
            <span className="text-[var(--text-muted)]">{icon}</span>
          )}
          <span className="widget-title">{title}</span>
        </div>
        {actions && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {actions}
          </div>
        )}
      </div>

      {/* Widget Content */}
      <div className={cn('flex-1 min-h-0', noPadding && '-mx-4 -mb-4')}>
        {children}
      </div>
    </div>
  )
}