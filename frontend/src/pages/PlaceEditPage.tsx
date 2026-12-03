import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { PageContainer } from '../components/ui/PageContainer'
import { PageHeader } from '../components/ui/PageHeader'
import { useAuth } from '../features/auth/useAuth'
import { PlaceForm } from '../features/places/PlaceForm'
import { usePlaceFormNavigation } from '../features/places/placeFormNavigation'
import { PlacesApiError, fetchPlace, updatePlace } from '../features/places/placesApi'
import type { Place, PlaceInput } from '../features/places/placesApi'

export function PlaceEditPage() {
  const { token } = useAuth()
  const { id } = useParams<{ id: string }>()

  const [place, setPlace] = useState<Place | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  // 戻り先：開いた画面(全件一覧 / 地図)。URLを直接開いた場合は編集前の都道府県のしおり(読み込み前は地図)
  const { backTo, backLabel, leave, complete } = usePlaceFormNavigation(place?.prefecture)

  useEffect(() => {
    if (!token || !id) return

    setPlace(null)
    setLoadError(null)

    fetchPlace(token, Number(id))
      .then(setPlace)
      .catch((err) => {
        setLoadError(err instanceof PlacesApiError ? err.errors[0] : '場所情報の取得に失敗しました')
      })
  }, [token, id])

  async function handleSubmit(input: PlaceInput) {
    if (!token || !id) return

    setErrors([])
    setSubmitting(true)
    try {
      const updated = await updatePlace(token, Number(id), input)
      // 印は保存に成功したときだけ表示する(失敗時はフォームに留まりエラーを表示する)
      complete(updated, 'updated')
    } catch (err) {
      setErrors(err instanceof PlacesApiError ? err.errors : ['場所の更新に失敗しました'])
      // 成功時は画面を離れるまで送信ボタンを無効のままにする(1つ戻る移動は非同期のため、二重送信を防ぐ)
      setSubmitting(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader backTo={backTo} backLabel={backLabel} onBack={leave} title="場所を編集" />

      {loadError && (
        <p role="alert" className="rounded-xl bg-brand-danger/10 px-3 py-2 text-sm text-brand-danger">
          {loadError}
        </p>
      )}

      {!loadError && !place && <p className="text-brand-muted">読み込み中です</p>}

      {!loadError && place && (
        <PlaceForm
          initialValues={{
            name: place.name,
            prefecture: place.prefecture,
            url: place.url ?? '',
            memo: place.memo ?? '',
          }}
          onSubmit={handleSubmit}
          submitting={submitting}
          errors={errors}
          submitLabel="更新する"
          cancelTo={backTo}
          onCancel={leave}
        />
      )}
    </PageContainer>
  )
}
