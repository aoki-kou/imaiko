import { useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { buttonClassName } from '../../components/ui/buttonStyles'
import { Card } from '../../components/ui/Card'
import { FormErrors } from '../../components/ui/FormErrors'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Textarea } from '../../components/ui/Textarea'
import { PREFECTURES } from '../../constants/prefectures'
import { PREFECTURE_TO_REGION, REGIONS } from '../../constants/regions'
import { isPlainLeftClick } from '../../utils/linkClick'
import type { PlaceInput } from './placesApi'

type PlaceFormProps = {
  initialValues: PlaceInput
  onSubmit: (input: PlaceInput) => void | Promise<void>
  submitting: boolean
  errors: string[]
  submitLabel: string
  /** キャンセルの移動先(新しいタブで開いた場合などに使う) */
  cancelTo: string
  /** キャンセルを通常のクリックで押したときの処理 */
  onCancel: () => void
}

/** 都道府県の選択肢を地方ごとにまとめる(地図の地方区分と同じ) */
const PREFECTURE_GROUPS = REGIONS.map((region) => ({
  region,
  prefectures: PREFECTURES.filter((prefecture) => PREFECTURE_TO_REGION[prefecture] === region),
}))

export function PlaceForm({
  initialValues,
  onSubmit,
  submitting,
  errors,
  submitLabel,
  cancelTo,
  onCancel,
}: PlaceFormProps) {
  // 保存に失敗してもフォームは表示したままのため、入力内容はそのまま残る
  const [name, setName] = useState(initialValues.name)
  const [prefecture, setPrefecture] = useState(initialValues.prefecture)
  const [url, setUrl] = useState(initialValues.url)
  const [memo, setMemo] = useState(initialValues.memo)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSubmit({ name, prefecture, url, memo })
  }

  function handleCancelClick(e: MouseEvent<HTMLAnchorElement>) {
    if (!isPlainLeftClick(e)) return
    e.preventDefault()
    onCancel()
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="place-name"
          label="場所名"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例）喫茶 ことり"
          autoComplete="off"
          required
          requiredMark
        />
        <Select
          id="place-prefecture"
          label="都道府県"
          value={prefecture}
          onChange={(e) => setPrefecture(e.target.value)}
          required
          requiredMark
        >
          <option value="" disabled>
            選択してください
          </option>
          {PREFECTURE_GROUPS.map(({ region, prefectures }) => (
            <optgroup key={region} label={region}>
              {prefectures.map((pref) => (
                <option key={pref} value={pref}>
                  {pref}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
        <Input
          id="place-url"
          label="参照URL"
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://"
        />
        <Textarea
          id="place-memo"
          label="メモ"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          rows={4}
          placeholder="行きたい理由、行く時期、注意点など"
        />
        <FormErrors errors={errors} />
        {/* スマホ幅ではボタンの文字が折り返さないよう縦に並べ、sm以上は横に並べる */}
        <div className="flex flex-col gap-3 pt-1 sm:flex-row">
          <Button type="submit" disabled={submitting} className="whitespace-nowrap sm:flex-1">
            {submitLabel}
          </Button>
          <Link
            to={cancelTo}
            onClick={handleCancelClick}
            className={buttonClassName({
              variant: 'ghost',
              className: 'inline-flex items-center justify-center whitespace-nowrap',
            })}
          >
            キャンセル
          </Link>
        </div>
      </form>
    </Card>
  )
}
