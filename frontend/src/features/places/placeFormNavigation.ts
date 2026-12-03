import { useCallback, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Location } from 'react-router-dom'
import { isPrefecture } from '../../constants/prefectures'
import type { Prefecture } from '../../constants/prefectures'
import { mapHomePath, mapSelectionNavigation } from '../shiori/useSelectedPrefecture'
import { useStamp } from '../stamp/StampContext'
import type { StampKind } from '../stamp/StampContext'
import type { Place } from './placesApi'

/**
 * 場所の登録・編集フォームの「戻り先」と、保存・キャンセル後の画面遷移・ブラウザ履歴。
 * 方針は docs/development-plan.md 3章「URLとブラウザの戻る操作」のとおり。
 *
 * - アプリ内(地図・全件一覧)からフォームを開くときは、開いた画面の種類と履歴のkeyを state.formOrigin に記録する
 * - 記録がある場合、キャンセル・戻るリンクは1つ戻る(フォームを履歴に残さず、同じ画面の履歴も増やさない)
 * - 保存後も1つ戻ってから、必要なときだけ移動する(地図なら保存した県へ、地図で県を選んだときと同じ規則で切り替える)
 * - 記録がない場合(URLを直接開いた・リロード前の履歴がない等)は、戻り先へ履歴を置き換えて移動する
 */

export type FormOriginScreen = 'map' | 'places'

type FormOrigin = { screen: FormOriginScreen; key: string }

type FormLocationState = { formOrigin?: FormOrigin }

/** フォームを開くリンクに渡す state(今いる画面を戻り先として記録する) */
export function formOriginState(screen: FormOriginScreen, location: Location): FormLocationState {
  return { formOrigin: { screen, key: location.key } }
}

/** 履歴の state から戻り先を読む。想定外の値は無視する(任意のURLへは戻さない) */
export function readFormOrigin(state: unknown): FormOrigin | null {
  const origin = (state as FormLocationState | null)?.formOrigin
  if (!origin || (origin.screen !== 'map' && origin.screen !== 'places') || typeof origin.key !== 'string') {
    return null
  }
  return origin
}

// ---- 保存後に戻った先で行うこと(印の表示・地図の県の切り替え) ----
// 1つ戻る操作は、リロード後だとページ全体の再読み込みになるため、メモリではなく sessionStorage に預ける。
// 戻った先の履歴のkeyが一致したときに1回だけ取り出すので、リロードや戻る・進むで印が再表示されることはない。

const PENDING_RETURN_KEY = 'imaiko_place_form_return'

type PendingReturn = {
  /** 戻り先の履歴のkey */
  originKey: string
  stamp: StampKind
  /** 地図へ戻ったあとに開く都道府県 */
  prefecture?: Prefecture
}

function savePendingReturn(pending: PendingReturn) {
  try {
    sessionStorage.setItem(PENDING_RETURN_KEY, JSON.stringify(pending))
  } catch {
    // 保存できない環境では印と県の切り替えを省く(戻る操作自体は行う)
  }
}

function takePendingReturn(currentKey: string): PendingReturn | null {
  try {
    const raw = sessionStorage.getItem(PENDING_RETURN_KEY)
    if (raw === null) return null
    // 一致しなくても消す(古い指示が後の画面で実行されないように)
    sessionStorage.removeItem(PENDING_RETURN_KEY)
    const pending = JSON.parse(raw) as PendingReturn
    return pending.originKey === currentKey ? pending : null
  } catch {
    return null
  }
}

/** AppLayout で使う。保存後に戻った画面で、印を表示し、地図なら保存した県を開く */
export function usePendingFormReturn() {
  const location = useLocation()
  const navigate = useNavigate()
  const showStamp = useStamp()

  useEffect(() => {
    const pending = takePendingReturn(location.key)
    if (!pending) return
    showStamp(pending.stamp)
    if (pending.prefecture && location.pathname === '/') {
      const next = mapSelectionNavigation(location, pending.prefecture)
      if (next) navigate(next.to, next.options)
    }
    // 履歴が変わったとき(location.key)だけ確認する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key])
}

/**
 * フォーム画面で使う。戻るリンク・キャンセル・保存後の移動をまとめる。
 * @param fallbackPrefecture 戻り先の記録がないときに開く都道府県(登録は初期値の県、編集は編集前の県)
 */
export function usePlaceFormNavigation(fallbackPrefecture?: string | null) {
  const location = useLocation()
  const navigate = useNavigate()
  const showStamp = useStamp()
  const origin = readFormOrigin(location.state)

  const backTo = origin?.screen === 'places' ? '/places' : mapHomePath(fallbackPrefecture)
  const backLabel = origin?.screen === 'places' ? '行きたい場所に戻る' : '地図に戻る'

  /** 戻るリンク・キャンセル */
  const leave = useCallback(() => {
    if (origin) {
      navigate(-1)
    } else {
      navigate(backTo, { replace: true })
    }
  }, [navigate, origin, backTo])

  /**
   * 保存に成功したあとの移動。
   * 全件一覧から開いた編集は一覧へ、それ以外は地図の保存した県へ戻る(登録は全件一覧から開いても地図へ)。
   */
  const complete = useCallback(
    (saved: Place, stamp: StampKind) => {
      const prefecture = isPrefecture(saved.prefecture) ? saved.prefecture : undefined

      if (origin?.screen === 'places' && stamp === 'updated') {
        savePendingReturn({ originKey: origin.key, stamp })
        navigate(-1)
      } else if (origin?.screen === 'map') {
        savePendingReturn({ originKey: origin.key, stamp, prefecture })
        navigate(-1)
      } else {
        // フォームの履歴を置き換え、戻る操作でフォームに戻らない(二重送信を防ぐ)
        navigate(mapHomePath(prefecture), { replace: true })
        showStamp(stamp)
      }
    },
    [navigate, origin, showStamp],
  )

  return { backTo, backLabel, leave, complete }
}
