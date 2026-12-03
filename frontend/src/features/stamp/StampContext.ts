import { createContext, useContext } from 'react'

/** 保存時の印の種類(登録:「保存」/ 編集:「更新」) */
export type StampKind = 'created' | 'updated'

export const StampContext = createContext<((kind: StampKind) => void) | null>(null)

/** 保存時の印を表示する関数を返す(印は AppLayout に1つだけ置いた StampToast に表示される) */
export function useStamp() {
  const showStamp = useContext(StampContext)
  if (!showStamp) throw new Error('useStamp は AppLayout の中で使ってください')
  return showStamp
}
