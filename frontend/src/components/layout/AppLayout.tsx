import { useCallback, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { usePendingFormReturn } from '../../features/places/placeFormNavigation'
import { StampContext } from '../../features/stamp/StampContext'
import type { StampKind } from '../../features/stamp/StampContext'
import { StampToast } from '../ui/StampToast'
import type { Stamp } from '../ui/StampToast'
import { MobileHeader } from './MobileHeader'
import { SideNav } from './SideNav'

/**
 * ログイン後の画面に共通のレイアウト。
 * PC(md以上)は左に縦書きサイドバー、スマホは上部バー＋「帖」メニューを表示する。
 * 保存時の印(StampToast)もここに1つだけ置き、保存後に画面を移っても表示を続ける。
 */
export function AppLayout() {
  const [stamp, setStamp] = useState<Stamp | null>(null)
  const nextStampId = useRef(0)

  // 短時間に続けて保存した場合は、新しい印で置き換える(id が変わるため動きとタイマーがやり直しになる)
  const showStamp = useCallback((kind: StampKind) => {
    nextStampId.current += 1
    setStamp({ kind, id: nextStampId.current })
  }, [])
  const hideStamp = useCallback(() => setStamp(null), [])

  return (
    <StampContext.Provider value={showStamp}>
      <PendingFormReturn />
      <div className="md:pl-24">
        <SideNav />
        <MobileHeader />
        <Outlet />
      </div>
      <StampToast stamp={stamp} onDone={hideStamp} />
    </StampContext.Provider>
  )
}

/** 保存後に戻った画面での後処理(useStamp を使うため Provider の内側に置く) */
function PendingFormReturn() {
  usePendingFormReturn()
  return null
}
