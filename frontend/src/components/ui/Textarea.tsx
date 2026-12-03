import type { ComponentPropsWithoutRef } from 'react'
import { FieldLabel } from './FieldLabel'

type TextareaProps = ComponentPropsWithoutRef<'textarea'> & {
  id: string
  label: string
  /** ラベルに「必須」の印を表示する */
  requiredMark?: boolean
}

export function Textarea({ id, label, requiredMark, className, ...rest }: TextareaProps) {
  return (
    <div>
      <FieldLabel htmlFor={id} label={label} requiredMark={requiredMark} />
      {/* 便箋のような罫線入りのメモ欄(ruled-paperは index.css で定義) */}
      <textarea
        id={id}
        className={[
          'ruled-paper mt-1 w-full rounded-sm border border-brand-border-strong bg-brand-surface px-3 py-0 text-brand-text',
          'placeholder:text-brand-muted/70',
          'focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light focus:outline-none',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />
    </div>
  )
}
