import {
  STATUS_LABEL,
  createProgressStore,
  type ProgressStatus,
} from '@pedagokit/sdk/core'

export const PROGRESS_KEY = 'ornithodex.progress'

export { STATUS_LABEL, type ProgressStatus }

export const ornithoProgress = createProgressStore({
  storageKey: PROGRESS_KEY,
})

export const {
  load: loadProgress,
  clear: clearProgress,
  record: recordProgress,
  statusOf,
  reviewIdsFor,
} = ornithoProgress
