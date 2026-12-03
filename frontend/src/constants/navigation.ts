import type { Location } from 'react-router-dom'
import { formOriginState, readFormOrigin } from '../features/places/placeFormNavigation'

/**
 * 共通ナビゲーションのメニュー定義。
 * PCの縦書きサイドバーとスマホの全画面メニューの両方がこの定義から描画される。
 * 未実装の機能は enabled: false で非表示にしておき、実装したら true に変えるだけで両方に表示される。
 */

export type NavIconName = 'map' | 'pin' | 'plus' | 'stamp' | 'user' | 'gear'

export type NavItemKey = 'map' | 'places' | 'add' | 'records' | 'account' | 'settings'

export type NavItem = {
  key: NavItemKey
  label: string
  to: string
  icon: NavIconName
  /** 主要な操作として朱色で強調する */
  primary?: boolean
  enabled: boolean
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'さがす',
    items: [
      { key: 'map', label: '地図', to: '/', icon: 'map', enabled: true },
      { key: 'places', label: '行きたい場所', to: '/places', icon: 'pin', enabled: true },
    ],
  },
  {
    label: 'ためる',
    items: [
      { key: 'add', label: '場所を追加', to: '/places/new', icon: 'plus', primary: true, enabled: true },
      // 行った場所・旅の思い出の記録(将来の機能)
      { key: 'records', label: '旅帖', to: '/records', icon: 'stamp', enabled: false },
    ],
  },
  {
    label: 'あなた',
    items: [
      // #21で表示する
      { key: 'account', label: 'マイページ', to: '/account', icon: 'user', enabled: false },
      { key: 'settings', label: '設定', to: '/settings', icon: 'gear', enabled: false },
    ],
  },
]

/** 表示する項目だけを残し、項目が1つもないグループは除く */
export function getVisibleNavGroups(groups: NavGroup[] = NAV_GROUPS): NavGroup[] {
  return groups
    .map((group) => ({ ...group, items: group.items.filter((item) => item.enabled) }))
    .filter((group) => group.items.length > 0)
}

const PLACE_EDIT_PATH = /^\/places\/[^/]+\/edit$/

/** 現在の画面に対応するメニュー項目(aria-currentを付ける項目)を返す */
export function getCurrentNavKey(location: Pick<Location, 'pathname' | 'state'>): NavItemKey | null {
  const { pathname } = location
  if (pathname === '/places/new') return 'add'
  if (pathname === '/places') return 'places'
  // 編集画面は、開いた画面(全件一覧 / 地図のしおりパネル)に合わせる。URLを直接開いた場合は「地図」
  if (PLACE_EDIT_PATH.test(pathname)) return readFormOrigin(location.state)?.screen === 'places' ? 'places' : 'map'
  // 地図ホーム(/、/?prefecture=)
  if (pathname === '/') return 'map'
  return null
}

/**
 * メニュー項目のリンクに渡す state。
 * 「場所を追加」は、地図・全件一覧から開いたときに戻り先を記録する(キャンセルで元の画面へ1つ戻れるように)。
 * すでに登録画面にいる場合は、今の記録を引き継ぐ(同じURLへのリンクは履歴を置き換えるため)。
 */
export function navLinkState(item: NavItem, location: Location): unknown {
  if (item.key !== 'add') return undefined
  if (location.pathname === item.to) return location.state
  if (location.pathname === '/') return formOriginState('map', location)
  if (location.pathname === '/places') return formOriginState('places', location)
  return undefined
}
