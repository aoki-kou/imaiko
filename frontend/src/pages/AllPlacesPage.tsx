import { useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { NavIcon } from '../components/ui/NavIcon'
import { PageHeader } from '../components/ui/PageHeader'
import { PREFECTURES } from '../constants/prefectures'
import { PlaceItem } from '../features/places/PlaceItem'
import { PlacesLoadStatus } from '../features/places/PlacesLoadStatus'
import { formOriginState } from '../features/places/placeFormNavigation'
import { usePlaceDeletion } from '../features/places/usePlaceDeletion'
import { usePlaces } from '../features/places/usePlaces'
import { mapHomePath } from '../features/shiori/useSelectedPrefecture'

/**
 * 「行きたい場所」(/places)：記したすべての場所を、都道府県ごとに(北から南の順)。
 * 件数・並び順は地図ホームと同じ usePlaces から求めるため、地図の件数と一致する。
 * 編集・削除はしおりパネルと共通の PlaceItem・usePlaceDeletion・ConfirmDialog を使う。
 */
export function AllPlacesPage() {
  const { places, counts, loadError, reload, removePlace } = usePlaces()
  const { requestDelete, deleteError, dialogProps } = usePlaceDeletion(removePlace)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const location = useLocation()

  const savedPrefectures = PREFECTURES.filter((prefecture) => counts[prefecture] > 0)

  let content
  if (loadError || places === null) {
    content = <PlacesLoadStatus loadError={loadError} onReload={reload} />
  } else if (savedPrefectures.length === 0) {
    content = (
      <div className="pt-2">
        <p className="font-display text-[15px] leading-loose text-brand-muted">まだ、どこも記していません。</p>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link to="/" className="font-bold text-brand-primary hover:underline">
            地図
          </Link>
          <Link
            to="/places/new"
            state={formOriginState('places', location)}
            className="font-bold text-brand-primary hover:underline"
          >
            場所を追加
          </Link>
        </p>
      </div>
    )
  } else {
    content = (
      <div className="grid gap-[22px] min-[900px]:grid-cols-2 min-[900px]:items-start">
        {savedPrefectures.map((prefecture) => (
          <section
            key={prefecture}
            aria-labelledby={`places-group-${prefecture}`}
            className="border border-brand-border bg-brand-surface px-[22px] pt-1 pb-2.5"
          >
            {/* 見出しから地図ホームのしおりパネルを開く。セクション(ランドマーク)の名前は県名だけにする */}
            <h2 className="border-b border-brand-primary">
              <Link
                to={mapHomePath(prefecture)}
                className="group flex items-baseline gap-2.5 pt-3.5 pb-2.5 text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                <span id={`places-group-${prefecture}`} className="flex-1 text-[21px] font-bold tracking-[0.08em]">
                  {prefecture}
                </span>
                <span className="text-base font-bold tracking-normal text-brand-accent-dark">{counts[prefecture]}件</span>
                <NavIcon
                  name="chevron-right"
                  className="size-4 self-center transition-transform group-hover:translate-x-0.5"
                />
                <span className="sr-only">(地図で開く)</span>
              </Link>
            </h2>
            <ol aria-label={`${prefecture}に記した場所`} className="[&>li:last-child]:border-b-0">
              {places
                .filter((place) => place.prefecture === prefecture)
                .map((place, index) => (
                  <PlaceItem key={place.id} place={place} index={index} origin="places" onRequestDelete={requestDelete} />
                ))}
            </ol>
          </section>
        ))}
      </div>
    )
  }

  return (
    <main className="px-4 py-8 md:px-9 md:py-10">
      <div className="mx-auto w-full max-w-5xl">
        <PageHeader eyebrow="しおり" title="行きたい場所" lead="記したすべての場所を、都道府県ごとに。" titleRef={titleRef} />

        {deleteError && (
          <p role="alert" className="mb-4 rounded-sm bg-brand-danger/10 px-3 py-2 text-sm text-brand-danger">
            {deleteError}
          </p>
        )}

        {content}
      </div>

      {/* 確認ダイアログはページに1つだけ置く(最後の1件を消して県のまとまりが消えても、ダイアログが一緒に消えないように) */}
      <ConfirmDialog {...dialogProps} fallbackFocusRef={titleRef} />
    </main>
  )
}
