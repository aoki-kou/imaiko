import type { ComponentPropsWithoutRef } from 'react'
import { FieldLabel } from './FieldLabel'

type InputProps = ComponentPropsWithoutRef<'input'> & {
  id: string
  label: string
  /** ラベルに「必須」の印を表示する */
  requiredMark?: boolean
}

export function Input({ id, label, requiredMark, className, ...rest }: InputProps) {
  return (
    <div>
      <FieldLabel htmlFor={id} label={label} requiredMark={requiredMark} />
      {/* 帳面に書き込むような下線だけの入力欄。フォーカス時は藍の線を太くする */}
      <input
        id={id}
        className={[
          'mt-1 w-full rounded-none border-0 border-b border-brand-border-strong bg-transparent px-1 py-2 text-brand-text',
          'placeholder:text-brand-muted/70',
          'focus:border-brand-primary focus:shadow-[0_1px_0_var(--color-brand-primary)] focus:outline-none',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />
    </div>
  )
}
