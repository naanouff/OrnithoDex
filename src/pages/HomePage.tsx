import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ProgressPill } from '@pedagokit/sdk/ui'
import { ParallaxLogo } from '../components/ParallaxLogo'
import { clearProgress, countReviewBirds } from '../lib/progress'

export function HomePage() {
  const [tick, setTick] = useState(0)
  const reviewCount = useMemo(() => countReviewBirds(), [tick])

  return (
    <section className="screen screen--home" aria-label="Accueil">
      <header className="brand">
        <ParallaxLogo />
        <p className="tagline-home">Apprends les oiseaux en t’amusant</p>
        {reviewCount > 0 ? (
          <p className="home-progress">
            <ProgressPill status="revoir" />
            <span>
              {reviewCount} espèce{reviewCount > 1 ? 's' : ''} à revoir
            </span>
          </p>
        ) : null}
      </header>
      <div className="cta">
        <Link className="btn" to="/collection">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          Collection
        </Link>
        <Link className="btn btn--secondary" to="/entrainement">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M6 12h12M4 8h2v8H4zM18 8h2v8h-2z" />
          </svg>
          Entraînement
        </Link>
      </div>
      {reviewCount > 0 ? (
        <p className="home-reset">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              if (!window.confirm('Effacer la progression enregistrée sur cet appareil\u00a0?')) {
                return
              }
              clearProgress()
              setTick((n) => n + 1)
            }}
          >
            Réinitialiser ma progression
          </button>
        </p>
      ) : null}
    </section>
  )
}
