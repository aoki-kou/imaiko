import { Link } from 'react-router-dom'
import type { MouseEvent, ReactNode, RefObject } from 'react'
import { isPlainLeftClick } from '../../utils/linkClick'

type PageHeaderProps = {
  title: string
  /** 戻るリンク(省略すると表示しない) */
  backTo?: string
  backLabel?: string
  /** 戻るリンクを通常のクリックで押したときの処理(省略すると backTo へ移動する) */
  onBack?: () => void
  /** 見出しの上の小さな添え字 */
  eyebrow?: string
  /** 見出しの下の説明文 */
  lead?: string
  /** フォーカスを移せるよう、見出しに tabIndex=-1 を付けて参照を渡す */
  titleRef?: RefObject<HTMLHeadingElement | null>
  action?: ReactNode
}

export function PageHeader({ title, backTo, backLabel, onBack, eyebrow, lead, titleRef, action }: PageHeaderProps) {
  function handleBackClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!onBack || !isPlainLeftClick(event)) return
    event.preventDefault()
    onBack()
  }

  return (
    // 藍の二重線で、帳面の見出しのように区切る
    <div className="mb-6 flex items-end justify-between gap-4 border-b-[3px] border-double border-brand-primary pb-3">
      <div className="min-w-0">
        {backTo && (
          <Link to={backTo} onClick={handleBackClick} className="text-sm text-brand-primary hover:underline">
            ← {backLabel}
          </Link>
        )}
        {eyebrow && (
          <p className={`${backTo ? 'mt-3' : ''} text-xs font-bold tracking-[0.4em] text-brand-accent-dark`}>{eyebrow}</p>
        )}
        <h1
          ref={titleRef}
          tabIndex={titleRef ? -1 : undefined}
          className={[
            backTo || eyebrow ? 'mt-1' : '',
            'text-2xl font-bold text-brand-primary',
            // フォーカスを移せる見出し(tabIndex=-1)だけ、フォーカス時の枠を出さない
            titleRef ? 'outline-none' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {title}
        </h1>
        {lead && <p className="mt-2 text-sm leading-relaxed text-brand-muted">{lead}</p>}
      </div>
      {action}
    </div>
  )
}
