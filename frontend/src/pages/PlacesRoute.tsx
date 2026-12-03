import { useSearchParams } from 'react-router-dom'
import { AllPlacesPage } from './AllPlacesPage'
import { LegacyPlacesRedirect } from './LegacyPlacesRedirect'

/**
 * /places の振り分け。
 * - prefecture クエリがある場合(旧URL /places?prefecture=京都府 など)は、地図ホームへ転送する(LegacyPlacesRedirect)
 * - ない場合は「行きたい場所」(全件一覧)を表示する
 */
export function PlacesRoute() {
  const [searchParams] = useSearchParams()
  return searchParams.has('prefecture') ? <LegacyPlacesRedirect /> : <AllPlacesPage />
}
