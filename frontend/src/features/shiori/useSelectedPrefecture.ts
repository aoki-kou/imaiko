import { useCallback, useEffect } from 'react'
import { createSearchParams, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import type { Location, NavigateOptions } from 'react-router-dom'
import { isPrefecture } from '../../constants/prefectures'
import type { Prefecture } from '../../constants/prefectures'

/** 地図の中で都道府県を選んで開いたことを、履歴のstateに記録する(閉じるときに1つ戻れるかの判定に使う) */
type ShioriLocationState = { openedFromMap?: boolean } | null

/** 地図ホームで特定の都道府県を開くURL */
export function mapHomePath(prefecture?: string | null): string {
  return prefecture && isPrefecture(prefecture) ? `/?${createSearchParams({ prefecture })}` : '/'
}

function readSelected(search: string): Prefecture | null {
  const raw = new URLSearchParams(search).get('prefecture')
  return raw !== null && isPrefecture(raw) ? raw : null
}

/**
 * 地図ホームを表示中に、都道府県を選んだときの移動先と履歴の扱い。
 * 未選択から開くときは履歴に追加し、開いたまま切り替えるときは置き換える(戻る1回で未選択の地図へ)。
 * すでにその県を開いている場合は null(移動しない)。
 * 地図での選択と、場所の登録・編集から地図へ戻ったときの県の切り替えの両方で使う。
 */
export function mapSelectionNavigation(
  location: Location,
  prefecture: Prefecture,
): { to: string; options: NavigateOptions } | null {
  const selected = readSelected(location.search)
  if (prefecture === selected) return null
  const openedFromMap = (location.state as ShioriLocationState)?.openedFromMap === true
  return {
    to: mapHomePath(prefecture),
    options: {
      replace: selected !== null,
      state: { openedFromMap: selected === null ? true : openedFromMap } satisfies ShioriLocationState,
    },
  }
}

/**
 * 地図ホームで選択中の都道府県を URL(/?prefecture=)で扱う。
 * 戻る操作の方針は docs/development-plan.md 3章「URLとブラウザの戻る操作」のとおり。
 */
export function useSelectedPrefecture() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const raw = searchParams.get('prefecture')
  const selected: Prefecture | null = raw !== null && isPrefecture(raw) ? raw : null
  const invalid = raw !== null && selected === null
  const openedFromMap = (location.state as ShioriLocationState)?.openedFromMap === true

  // 存在しない都道府県名を指定して開いた場合は、未選択の地図へ置き換える
  useEffect(() => {
    if (invalid) navigate('/', { replace: true })
  }, [invalid, navigate])

  const select = useCallback(
    (prefecture: Prefecture) => {
      const next = mapSelectionNavigation(location, prefecture)
      if (next) navigate(next.to, next.options)
    },
    [navigate, location],
  )

  const clear = useCallback(() => {
    if (selected === null) return
    // 地図の中で開いた場合は1つ戻って未選択の地図へ。URLを直接開いた場合は戻る先がアプリ外の可能性があるため置き換える
    if (openedFromMap) {
      navigate(-1)
    } else {
      navigate('/', { replace: true })
    }
  }, [navigate, selected, openedFromMap])

  return { selected, select, clear }
}
