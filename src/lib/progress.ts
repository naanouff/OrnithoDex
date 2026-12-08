import {
  STATUS_LABEL,
  createProgressStore,
  type ProgressStatus,
} from '@pedagokit/sdk/core'
import type { QuizMode } from './quiz'

export const PROGRESS_KEY = 'ornithodex.progress'

/** Modes quiz suivis par espèce (Acquis = les deux clean). */
export const QUIZ_MODE_TOTAL = 2

export { STATUS_LABEL, type ProgressStatus }

export const ornithoProgress = createProgressStore({
  storageKey: PROGRESS_KEY,
})

export const {
  load: loadProgress,
  clear: clearProgress,
  record: recordProgress,
  setTotal: setProgressTotal,
  statusOf,
  combinedStatus,
  reviewIdsFor,
} = ornithoProgress

/** Enregistre un coup de quiz pour une espèce (clé = id oiseau). */
export function recordBirdQuiz(
  birdId: string,
  mode: QuizMode,
  correct: boolean,
): void {
  setProgressTotal(birdId, QUIZ_MODE_TOTAL)
  recordProgress(birdId, mode, correct ? 'ok' : 'miss', correct)
}

/** Nombre d’espèces marquées « À revoir » (toutes activités). */
export function countReviewBirds(): number {
  const data = loadProgress()
  let n = 0
  for (const key of Object.keys(data.schemas)) {
    if (statusOf(key) === 'revoir') n += 1
  }
  return n
}
