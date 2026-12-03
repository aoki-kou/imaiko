import { useState } from 'react'
import type { ComponentProps } from 'react'
import type { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { PlacesApiError } from './placesApi'
import type { Place } from './placesApi'

type ConfirmDialogProps = ComponentProps<typeof ConfirmDialog>

/**
 * 場所の削除(確認ダイアログ → 削除 → 失敗時のエラー表示)の状態と処理。
 * 地図のしおりパネルと全件一覧で共通に使い、ConfirmDialog に渡す値もここでそろえる。
 * onDelete は usePlaces の removePlace(成功時は一覧・件数・地図の色へすぐ反映し、失敗時は例外を投げる)を想定する。
 */
export function usePlaceDeletion(onDelete: (id: number) => Promise<void>) {
  const [pendingDelete, setPendingDelete] = useState<Place | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function confirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await onDelete(pendingDelete.id)
    } catch (err) {
      setDeleteError(err instanceof PlacesApiError ? err.errors[0] : '場所の削除に失敗しました')
    } finally {
      setDeleting(false)
      setPendingDelete(null)
    }
  }

  const dialogProps = {
    open: pendingDelete !== null,
    title: '場所を削除しますか？',
    message: pendingDelete ? `「${pendingDelete.name}」をしおりから削除します。この操作は取り消せません。` : '',
    confirmLabel: '削除する',
    busy: deleting,
    onConfirm: confirmDelete,
    onCancel: () => setPendingDelete(null),
  } satisfies Omit<ConfirmDialogProps, 'fallbackFocusRef'>

  return {
    /** 削除ボタンから呼ぶ(確認ダイアログを開く) */
    requestDelete: setPendingDelete,
    deleteError,
    clearDeleteError: () => setDeleteError(null),
    dialogProps,
  }
}
