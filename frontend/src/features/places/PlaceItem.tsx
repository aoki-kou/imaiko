import { Link, useLocation } from 'react-router-dom'
import { NavIcon } from '../../components/ui/NavIcon'
import { toKanjiNumber } from '../../utils/kanjiNumber'
import { formOriginState } from './placeFormNavigation'
import type { FormOriginScreen } from './placeFormNavigation'
import type { Place } from './placesApi'

type PlaceItemProps = {
  place: Place
  /** 都道府県の中での番号(0始まり)。漢数字で表示する */
  index: number
  /** 表示している画面。編集画面の戻り先として記録する */
  origin: FormOriginScreen
  /** 削除ボタンから呼ぶ(確認ダイアログを開く) */
  onRequestDelete: (place: Place) => void
}

function displayHost(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

/** 場所1件分の表示(名前・メモ・参照URL・編集・削除)。地図のしおりパネルと全件一覧で共通に使う */
export function PlaceItem({ place, index, origin, onRequestDelete }: PlaceItemProps) {
  const location = useLocation()

  return (
    <li className="flex gap-3 border-b border-brand-border py-3.5">
      <span aria-hidden="true" className="min-w-[1.4em] pt-0.5 font-display text-[13px] font-bold text-brand-accent-dark">
        {toKanjiNumber(index + 1)}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-[17px] font-bold break-words text-brand-primary">{place.name}</h3>
        {place.memo && (
          <p className="mt-1 text-[13px] leading-relaxed break-words whitespace-pre-wrap text-brand-muted">
            {place.memo}
          </p>
        )}
        {place.url && (
          <a
            href={place.url}
            target="_blank"
            rel="noreferrer"
            className="mt-1.5 inline-flex max-w-full items-center gap-1 border-b border-brand-border-strong text-xs text-brand-primary hover:text-brand-primary-hover"
          >
            <NavIcon name="external" className="size-3.5 flex-none" />
            <span className="truncate">{displayHost(place.url)}</span>
            <span className="sr-only">(新しいタブで開く)</span>
          </a>
        )}
        <div className="mt-2.5 flex items-center gap-4 text-sm">
          <Link
            to={`/places/${place.id}/edit`}
            state={formOriginState(origin, location)}
            className="inline-flex items-center gap-1 rounded text-brand-primary hover:underline focus-visible:outline-2 focus-visible:outline-brand-primary"
          >
            <NavIcon name="edit" className="size-4" />
            編集
            <span className="sr-only">({place.name})</span>
          </Link>
          <button
            type="button"
            onClick={() => onRequestDelete(place)}
            className="rounded text-brand-danger hover:underline focus-visible:outline-2 focus-visible:outline-brand-danger"
          >
            削除
            <span className="sr-only">({place.name})</span>
          </button>
        </div>
      </div>
    </li>
  )
}
