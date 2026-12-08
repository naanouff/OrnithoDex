import type { ReactNode } from 'react'
import {
  foldSearch as fold,
  shortSourceLabel as shortLabel,
  type SourceRef,
} from '@pedagokit/sdk/core'

/** Gras / italiques markdown simples — pas de HTML inventé. */
export function renderInlineMarkdown(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={index}>{part.slice(1, -1)}</em>
    }
    return <span key={index}>{part}</span>
  })
}

/** Texte brut pour composants PedagoKit qui n’acceptent pas de ReactNode. */
export function stripInlineMarkdown(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1')
}

/** Recherche tolérante : casse + accents. */
export function foldSearch(value: string): string {
  return fold(value)
}

/** Libellé court pour l’élève (pas l’id technique). */
export function shortSourceLabel(
  source: SourceRef | undefined,
  fallbackId: string,
): string {
  return shortLabel(source, fallbackId)
}
