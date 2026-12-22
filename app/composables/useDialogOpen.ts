/** v-model boolean dialog — BaseOverlayDialog bilan */
export function useDialogOpen(
  get: () => boolean,
  set: (v: boolean) => void,
) {
  return computed({
    get,
    set,
  })
}