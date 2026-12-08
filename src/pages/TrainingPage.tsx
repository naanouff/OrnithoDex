import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { birdsForMode, loadQuizScore, resetQuizScore } from '../lib/quiz'
import { clearProgress, countReviewBirds } from '../lib/progress'

export function TrainingPage() {
  const photoCount = birdsForMode('photo').length
  const chantCount = birdsForMode('chant').length
  const photoOk = photoCount >= 4
  const chantOk = chantCount >= 4
  const [score, setScore] = useState(() => loadQuizScore())
  const [tick, setTick] = useState(0)
  const reviewCount = useMemo(() => countReviewBirds(), [tick])

  function onResetScore() {
    resetQuizScore()
    setScore({ correct: 0, answered: 0 })
  }

  function onResetProgress() {
    if (!window.confirm('Effacer aussi les pastilles Acquis / À revoir\u00a0?')) return
    clearProgress()
    setTick((n) => n + 1)
  }

  return (
    <section className="screen" aria-label="Entraînement">
      <header className="screen-head">
        <div>
          <h2>Entraînement</h2>
          <p>Comme un défi — 1 question, 4 choix</p>
        </div>
      </header>
      <div className="mode-list">
        {photoOk ? (
          <div className="mode mode--photo mode--block">
            <strong>Photo → nom</strong>
            <span>Reconnais l’espèce — {photoCount} photos</span>
            <div className="mode__series" role="group" aria-label="Longueur de série photo">
              <Link className="mode__serie" to="/entrainement/photo?serie=10">
                Série 10
              </Link>
              <Link className="mode__serie" to="/entrainement/photo?serie=20">
                Série 20
              </Link>
            </div>
          </div>
        ) : (
          <div className="mode mode--photo is-disabled" aria-disabled="true">
            <strong>Photo → nom</strong>
            <span>Pas assez de photos pour ce mode</span>
          </div>
        )}
        {chantOk ? (
          <div className="mode mode--block">
            <strong>Chant → espèce</strong>
            <span>Identifie à l’écoute — {chantCount} chants</span>
            <div className="mode__series" role="group" aria-label="Longueur de série chant">
              <Link className="mode__serie" to="/entrainement/chant?serie=10">
                Série 10
              </Link>
              <Link className="mode__serie" to="/entrainement/chant?serie=20">
                Série 20
              </Link>
            </div>
          </div>
        ) : (
          <div className="mode is-disabled" aria-disabled="true">
            <strong>Chant → espèce</strong>
            <span>Pas assez d’audio local pour ce mode</span>
          </div>
        )}
      </div>
      {score.answered > 0 || reviewCount > 0 ? (
        <div className="training-score">
          {score.answered > 0 ? (
            <p>
              Score cumulé : {score.correct} / {score.answered}
            </p>
          ) : null}
          {reviewCount > 0 ? (
            <p>
              {reviewCount} espèce{reviewCount > 1 ? 's' : ''} à revoir (pastilles Collection)
            </p>
          ) : null}
          {score.answered > 0 ? (
            <button type="button" className="btn btn--ghost" onClick={onResetScore}>
              Remettre le score à zéro
            </button>
          ) : null}
          {reviewCount > 0 ? (
            <button type="button" className="btn btn--ghost" onClick={onResetProgress}>
              Réinitialiser la progression
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
