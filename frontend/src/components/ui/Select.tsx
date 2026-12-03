import type { ComponentPropsWithoutRef } from 'react'
import { FieldLabel } from './FieldLabel'

type SelectProps = ComponentPropsWithoutRef<'select'> & {
  id: string
  label: string
  /** ラベルに「必須」の印を表示する */
  requiredMark?: boolean
}

export function Select({ id, label, requiredMark, className, children, ...rest }: SelectProps) {
  return (
    <div>
      <FieldLabel htmlFor={id} label={label} requiredMark={requiredMark} />
      <select
        id={id}
        className={[
          'mt-1 w-full rounded-none border-0 border-b border-brand-border-strong bg-transparent px-1 py-2 text-brand-text',
          'focus:border-brand-primary focus:shadow-[0_1px_0_var(--color-brand-primary)] focus:outline-none',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {children}
      </select>
    </div>
  )
}
