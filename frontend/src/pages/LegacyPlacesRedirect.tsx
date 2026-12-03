import { Navigate, useSearchParams } from 'react-router-dom'
import { mapHomePath } from '../features/shiori/useSelectedPrefecture'

/**
 * 旧URL /places?prefecture=京都府 を /?prefecture=京都府 へ置き換えて転送する(旧URLには戻らない)。
 * 空・存在しない都道府県名の場合は / へ転送する。
 * prefecture クエリがある場合だけ PlacesRoute から使われる(クエリのない /places は全件一覧を表示する)。
 */
export function LegacyPlacesRedirect() {
  const [searchParams] = useSearchParams()
  return <Navigate to={mapHomePath(searchParams.get('prefecture'))} replace />
}
