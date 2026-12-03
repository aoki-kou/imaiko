import type { MouseEvent } from 'react'

/**
 * 修飾キーなしの左クリックか(新しいタブで開く操作などはブラウザ標準の動作に任せる)。
 * リンクの href を残したまま、通常のクリックだけを独自の画面遷移に置き換えるときに使う。
 */
export function isPlainLeftClick(event: MouseEvent<HTMLElement>): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.shiftKey
  )
}
