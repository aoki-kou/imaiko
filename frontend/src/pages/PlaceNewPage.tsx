import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageContainer } from '../components/ui/PageContainer'
import { PageHeader } from '../components/ui/PageHeader'
import { useAuth } from '../features/auth/useAuth'
import { PlaceForm } from '../features/places/PlaceForm'
import { usePlaceFormNavigation } from '../features/places/placeFormNavigation'
import { PlacesApiError, createPlace } from '../features/places/placesApi'
import type { PlaceInput } from '../features/places/placesApi'

export function PlaceNewPage() {
  const { token } = useAuth()
  const [searchParams] = useSearchParams()
  const initialPrefecture = searchParams.get('prefecture') ?? ''
  const { backTo, backLabel, leave, complete } = usePlaceFormNavigation(initialPrefecture)

  const [errors, setErrors] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(input: PlaceInput) {
    if (!token) return

    setErrors([])
    setSubmitting(true)
    try {
      const place = await createPlace(token, input)
      // 印は保存に成功したときだけ表示する(失敗時はフォームに留まりエラーを表示する)
      complete(place, 'created')
    } catch (err) {
      setErrors(err instanceof PlacesApiError ? err.errors : ['場所の登録に失敗しました'])
      // 成功時は画面を離れるまで送信ボタンを無効のままにする(1つ戻る移動は非同期のため、二重送信を防ぐ)
      setSubmitting(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        backTo={backTo}
        backLabel={backLabel}
        onBack={leave}
        eyebrow="新しい頁"
        title="場所を記す"
        lead="SNSやWebで見つけた『いつか』を、一か所ずつ。"
      />
      <PlaceForm
        initialValues={{ name: '', prefecture: initialPrefecture, url: '', memo: '' }}
        onSubmit={handleSubmit}
        submitting={submitting}
        errors={errors}
        submitLabel="この場所を記す"
        cancelTo={backTo}
        onCancel={leave}
      />
    </PageContainer>
  )
}
