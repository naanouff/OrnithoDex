import {
  buildQuizQuestion,
  loadQuizScore as loadScore,
  parseSeriesSize as parseSize,
  resetQuizScore as resetScore,
  saveQuizScore as saveScore,
  shuffleInPlace,
  type QuizItem,
  type QuizScore,
  type SeriesSize,
} from '@pedagokit/sdk/core'
import { birds } from '../data/birds'
import type { Bird } from '../types/bird'
import { resolveBirdImageUrl } from './media'

export type QuizMode = 'photo' | 'chant'

export type QuizQuestion = {
  mode: QuizMode
  bird: Bird
  /** Quatre noms communs, dont la bonne réponse. */
  choices: string[]
  correctIndex: number
  imageUrl?: string
  /** Fichier local `/audio/birds/…`. */
  audioUrl?: string
  audioEmbedUrl?: string
  audioPageUrl?: string
}

export type { SeriesSize, QuizScore }

const SCORE_KEY = 'ornithodex.quiz.score'

type BirdQuizItem = QuizItem & { bird: Bird }

export { shuffleInPlace }

export function loadQuizScore(): QuizScore {
  return loadScore(SCORE_KEY)
}

export function saveQuizScore(score: QuizScore): void {
  saveScore(SCORE_KEY, score)
}

export function resetQuizScore(): void {
  resetScore(SCORE_KEY)
}

export function parseSeriesSize(raw: string | null): SeriesSize | null {
  return parseSize(raw)
}

export function xenoCantoEmbedUrl(pageUrl: string): string | undefined {
  const m = pageUrl.match(/xeno-canto\.org\/(\d+)/i)
  if (!m) return undefined
  return `https://xeno-canto.org/${m[1]}/embed`
}

/**
 * Quiz chant : uniquement audio **local** (`/audio/…`).
 * Les embeds Xeno-canto distants peuvent afficher le nom de l’espèce (fuite de réponse).
 */
function hasPlayableAudio(bird: Bird): boolean {
  return Boolean(bird.audio?.some((a) => a.startsWith('/audio/')))
}

export function birdsForMode(mode: QuizMode): Bird[] {
  if (mode === 'photo') {
    return birds.filter((bird) => Boolean(resolveBirdImageUrl(bird.image)))
  }
  return birds.filter((bird) => hasPlayableAudio(bird))
}

function toItems(mode: QuizMode): BirdQuizItem[] {
  return birdsForMode(mode).map((bird) => ({
    id: bird.id,
    label: bird.commonName,
    category: bird.order,
    bird,
  }))
}

export function buildQuestion(
  mode: QuizMode,
  excludeIds: string[] = [],
): QuizQuestion | null {
  const built = buildQuizQuestion({
    items: toItems(mode),
    excludeIds,
    choiceCount: 4,
  })
  if (!built) return null

  const bird = built.item.bird
  const question: QuizQuestion = {
    mode,
    bird,
    choices: built.choices,
    correctIndex: built.correctIndex,
  }

  if (mode === 'photo') {
    question.imageUrl = resolveBirdImageUrl(bird.image)
  } else {
    const local = bird.audio?.find((a) => a.startsWith('/audio/'))
    if (local) {
      question.audioUrl = local
      const remote = bird.audioRemote?.[0]
      if (remote?.includes('xeno-canto')) {
        question.audioPageUrl = remote
      }
    }
  }

  return question
}
