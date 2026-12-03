type PlacesLoadStatusProps = {
  loadError: string | null
  onReload: () => void
  className?: string
}

/** 場所一覧の読み込み中・読み込み失敗の表示。地図のしおりパネルと全件一覧で共通に使う */
export function PlacesLoadStatus({ loadError, onReload, className }: PlacesLoadStatusProps) {
  if (!loadError) {
    return <p className={['text-brand-muted', className].filter(Boolean).join(' ')}>読み込み中です</p>
  }

  return (
    <div className={className}>
      <p role="alert" className="rounded-sm bg-brand-danger/10 px-3 py-2 text-sm text-brand-danger">
        {loadError}
      </p>
      <button
        type="button"
        onClick={onReload}
        className="mt-3 text-sm font-bold text-brand-primary hover:underline focus-visible:outline-2 focus-visible:outline-brand-primary"
      >
        もう一度読み込む
      </button>
    </div>
  )
}
