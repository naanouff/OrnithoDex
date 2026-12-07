import { useHorizontalSwipe } from '@pedagokit/sdk/ui'
import type { RefObject } from 'react'

type Options = {
  enabled: boolean
  onPrev: () => void
  onNext: () => void
  canPrev: boolean
  canNext: boolean
}

/** Swipe horizontal sur la fiche ; ignore le scroll vertical dominant. */
export function useSheetBrowseSwipe(
  sheetRef: RefObject<HTMLElement | null>,
  options: Options,
) {
  useHorizontalSwipe(sheetRef, options)
}
