import { useEffect } from 'react'
import type { StampKind } from '../../features/stamp/StampContext'

/** 表示時間(index.css の stamp-fade と合わせる) */
const STAMP_DURATION_MS = 1_900

const STAMP_TEXT: Record<StampKind, string> = { created: '保存', updated: '更新' }
const STAMP_MESSAGE: Record<StampKind, string> = { created: '場所を保存しました', updated: '場所を更新しました' }

export type Stamp = { kind: StampKind; id: number }

type StampToastProps = {
  stamp: Stamp | null
  onDone: () => void
}

/**
 * 保存時に押される朱の印。画面の中央に重ねて表示し、時間がたつと消える。
 * 下の画面の操作を妨げないよう pointer-events を無効にする。
 * prefers-reduced-motion では押す・薄れる動きをなくし、同じ時間だけ静止して表示する。
 * 読み上げ用の領域は常に置いておき、文言の変化で通知する(表示と同時に作った領域は読み上げられないことがあるため)。
 */
export function StampToast({ stamp, onDone }: StampToastProps) {
  // 新しい印(id が変わる)ごとにタイマーを張り直し、消えたとき・画面を離れたときはタイマーを残さない
  useEffect(() => {
    if (!stamp) return
    const timerId = setTimeout(onDone, STAMP_DURATION_MS)
    return () => clearTimeout(timerId)
  }, [stamp, onDone])

  return (
    <>
      <p role="status" className="sr-only">
        {stamp ? STAMP_MESSAGE[stamp.kind] : ''}
      </p>
      {stamp && (
        <div
          key={stamp.id}
          aria-hidden="true"
          data-testid="stamp-toast"
          className="pointer-events-none fixed inset-0 z-50 grid animate-stamp-fade place-items-center bg-[radial-gradient(circle,rgb(245_240_227/0.65),transparent_60%)] motion-reduce:animate-none"
        >
          <div className="animate-stamp-press motion-reduce:animate-none">
            {/* 朱肉のかすれ(#ink)は印などの小さな要素だけに使う */}
            <span className="grid size-[148px] -rotate-8 place-items-center rounded-full border-[5px] border-brand-accent text-brand-accent mix-blend-multiply shadow-[inset_0_0_0_4px_var(--color-brand-surface),inset_0_0_0_7px_var(--color-brand-accent)] [filter:url(#ink)]">
              <span className="font-display text-[40px] font-bold tracking-[0.1em] [writing-mode:vertical-rl]">
                {STAMP_TEXT[stamp.kind]}
              </span>
            </span>
          </div>
        </div>
      )}
    </>
  )
}
