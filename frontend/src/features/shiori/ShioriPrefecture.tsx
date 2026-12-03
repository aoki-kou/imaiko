import { useState } from 'react'
import type { RefObject } from 'react'
import { Link, createSearchParams, useLocation } from 'react-router-dom'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { NavIcon } from '../../components/ui/NavIcon'
import type { Prefecture } from '../../constants/prefectures'
import { PREFECTURE_TO_REGION } from '../../constants/regions'
import { toKanjiNumber } from '../../utils/kanjiNumber'
import { PlaceItem } from '../places/PlaceItem'
import { formOriginState } from '../places/placeFormNavigation'
import type { Place } from '../places/placesApi'
import { usePlaceDeletion } from '../places/usePlaceDeletion'
import { ShioriHead } from './ShioriHead'
import { SHIORI_FOOT, SHIORI_LAYOUT, SHIORI_MAIN } from './shioriStyles'

type ShioriPrefectureProps = {
  prefecture: Prefecture
  places: Place[]
  onDelete: (id: number) => Promise<void>
  headingRef: RefObject<HTMLHeadingElement | null>
}

/** 選択した都道府県の「しおり」：保存した場所の一覧と、登録・編集・削除への導線 */
export function ShioriPrefecture({ prefecture, places, onDelete, headingRef }: ShioriPrefectureProps) {
  const location = useLocation()
  const { requestDelete, deleteError, clearDeleteError, dialogProps } = usePlaceDeletion(onDelete)
  // 別の県へ切り替えたら、前の県の削除エラーは消す(前回の描画時の県と比べて描画中に更新する)
  const [errorPrefecture, setErrorPrefecture] = useState(prefecture)
  if (errorPrefecture !== prefecture) {
    setErrorPrefecture(prefecture)
    clearDeleteError()
  }

  const count = places.length

  return (
    <div className={SHIORI_LAYOUT}>
      <ShioriHead eyebrow={PREFECTURE_TO_REGION[prefecture]} title={prefecture} headingRef={headingRef}>
        {count > 0 && (
          // 件数の印(朱肉のかすれはロゴ・印などの小さな要素だけに使う)
          <span className="ml-auto inline-grid size-11 -rotate-8 place-items-center rounded-full border-2 border-brand-accent font-display text-base leading-none font-bold text-brand-accent-dark [filter:url(#ink)] [writing-mode:horizontal-tb] md:mt-3 md:ml-0 md:size-[50px] md:text-lg">
            <span aria-hidden="true" className="flex flex-col items-center">
              {toKanjiNumber(count)}
              <small className="text-[9px] tracking-[0.1em]">件</small>
            </span>
            <span className="sr-only">{count}件</span>
          </span>
        )}
      </ShioriHead>

      <div className={SHIORI_MAIN}>
        {deleteError && (
          <p role="alert" className="mb-3 rounded-sm bg-brand-danger/10 px-3 py-2 text-sm text-brand-danger">
            {deleteError}
          </p>
        )}

        {count > 0 ? (
          <ol aria-label={`${prefecture}に記した場所`}>
            {places.map((place, index) => (
              <PlaceItem key={place.id} place={place} index={index} origin="map" onRequestDelete={requestDelete} />
            ))}
          </ol>
        ) : (
          <p className="pt-3 font-display text-[15px] leading-loose text-brand-muted">
            この頁は、まだ白紙です。
            <br />
            最初の一か所を記しましょう。
          </p>
        )}
      </div>

      <div className={SHIORI_FOOT}>
        <Link
          to={{ pathname: '/places/new', search: createSearchParams({ prefecture }).toString() }}
          state={formOriginState('map', location)}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-brand-primary font-bold tracking-[0.08em] text-brand-surface shadow-[0_2px_0_var(--color-brand-primary-deep)] hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
        >
          <NavIcon name="plus" className="size-5 text-[#ffb4a3]" />
          この県に記す
        </Link>
      </div>

      <ConfirmDialog {...dialogProps} fallbackFocusRef={headingRef} />
    </div>
  )
}
