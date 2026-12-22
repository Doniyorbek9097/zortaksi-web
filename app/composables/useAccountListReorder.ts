/** Hisoblar ro'yxati — tutqichdan bosib tortish (vertical) */
export function useAccountListReorder(
  move: (fromIndex: number, toIndex: number) => void,
) {
  const listRef = ref<HTMLElement | null>(null)
  const dragIndex = ref<number | null>(null)
  const reordering = ref(false)

  const rowIndexAt = (clientY: number): number => {
    const root = listRef.value
    if (!root) return 0
    const rows = root.querySelectorAll<HTMLElement>('[data-account-row]')
    if (!rows.length) return 0
    for (let i = 0; i < rows.length; i++) {
      const rect = rows[i].getBoundingClientRect()
      if (clientY < rect.top + rect.height / 2) return i
    }
    return rows.length - 1
  }

  const endDrag = () => {
    dragIndex.value = null
    reordering.value = false
    document.removeEventListener('pointermove', onDocMove)
    document.removeEventListener('pointerup', endDrag)
    document.removeEventListener('pointercancel', endDrag)
  }

  const onDocMove = (e: PointerEvent) => {
    if (dragIndex.value === null) return
    const target = rowIndexAt(e.clientY)
    const from = dragIndex.value
    if (target !== from) {
      move(from, target)
      dragIndex.value = target
    }
  }

  const startDrag = (index: number, e: PointerEvent) => {
    if (e.button !== 0) return
    dragIndex.value = index
    reordering.value = true
    document.addEventListener('pointermove', onDocMove, { passive: true })
    document.addEventListener('pointerup', endDrag)
    document.addEventListener('pointercancel', endDrag)
  }

  onBeforeUnmount(endDrag)

  return { listRef, dragIndex, reordering, startDrag }
}