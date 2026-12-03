type FieldLabelProps = {
  htmlFor: string
  label: string
  /** 「必須」の印を表示する(入力欄の required 属性で読み上げられるため、印自体は読み上げない) */
  requiredMark?: boolean
}

/** Input・Select・Textarea に共通のラベル */
export function FieldLabel({ htmlFor, label, requiredMark = false }: FieldLabelProps) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-bold tracking-wide text-brand-text">
      {label}
      {requiredMark && (
        <em aria-hidden="true" className="ml-1.5 text-[11px] tracking-[0.1em] text-brand-accent-dark not-italic">
          必須
        </em>
      )}
    </label>
  )
}
