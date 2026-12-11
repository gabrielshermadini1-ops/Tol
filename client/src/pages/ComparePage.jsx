import { Link, useSearchParams } from 'react-router-dom';
import { getConditionClass, useProducts } from '../hooks/useProducts';
import {
  calculateAverageScore,
  compareConditions,
  comparePrices,
  evaluateSegment,
  getValidScore,
  hasCompleteScores,
  SCORE_CATEGORIES,
  USAGE_SEGMENTS,
} from '../utils/compareUtils';

function ComparePage() {
  const [searchParams] = useSearchParams();
  const { products, loading, error, reload } = useProducts();

  const rawIds = searchParams.get('ids') || '';
  const selectedIds = rawIds
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  const phoneA = products.find((item) => item._id === selectedIds[0]);
  const phoneB = products.find((item) => item._id === selectedIds[1]);
  const hasTwoPhones = Boolean(
    phoneA && phoneB && phoneA._id !== phoneB._id
  );

  if (loading) {
    return (
      <section className="compare-page">
        <div className="status-box" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>ტელეფონების მონაცემები იტვირთება MongoDB-დან...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="compare-page">
        <div className="status-box status-error" role="alert">
          <h2>შეცდომა</h2>
          <p>{error}</p>
          <button type="button" className="retry-btn" onClick={reload}>
            თავიდან ცდა
          </button>
        </div>
      </section>
    );
  }

  if (!hasTwoPhones) {
    return (
      <section className="compare-page">
        <div className="status-box status-empty">
          <h2>შედარებისთვის აირჩიე ზუსტად 2 ტელეფონი</h2>
          <p>
            მთავარ გვერდზე დააჭირე „შედარება“ ღილაკს სასურველ 2 ტელეფონზე.
          </p>
          <Link to="/" className="refresh-btn hero-btn">
            კატალოგზე დაბრუნება
          </Link>
        </div>
      </section>
    );
  }

  const avgA = calculateAverageScore(phoneA);
  const avgB = calculateAverageScore(phoneB);
  const bothHaveCompleteScores =
    hasCompleteScores(phoneA) && hasCompleteScores(phoneB);

  let overallWinner = 'incomplete';
  if (avgA !== null && avgB !== null) {
    if (Math.abs(avgA - avgB) < 0.01) {
      overallWinner = 'tie';
    } else {
      overallWinner = avgA > avgB ? 'A' : 'B';
    }
  }

  const priceResult = comparePrices(phoneA, phoneB);
  const conditionResult = compareConditions(phoneA, phoneB);

  return (
    <section className="compare-page" aria-label="ტელეფონების შედარება">
      <div className="section-header">
        <div>
          <h1>ტელეფონების შედარება</h1>
          <p className="subtitle">
            {phoneA.name} vs {phoneB.name}
          </p>
        </div>
        <Link to="/" className="secondary-btn hero-link-btn">
          სხვა ტელეფონების არჩევა
        </Link>
      </div>

      {!bothHaveCompleteScores && (
        <div className="feedback-banner feedback-warning" role="status">
          შენიშვნა: ერთ-ერთ ან ორივე ტელეფონს არ აქვს სრული `scores` მონაცემები
          (ძველი ჩანაწერი), ამიტომ ნაწილი შეფასებისა აღნიშნულია როგორც „—“.
        </div>
      )}

      {/* Side-by-side VS hero */}
      <div className="compare-vs-grid">
        {[
          { phone: phoneA, avg: avgA, side: 'A' },
          { phone: phoneB, avg: avgB, side: 'B' },
        ].map(({ phone, avg, side }) => {
          const isWinner = overallWinner === side;
          return (
            <article
              key={phone._id}
              className={
                isWinner ? 'compare-hero-card winner' : 'compare-hero-card'
              }
            >
              {isWinner && (
                <span className="winner-crown-badge">🏆 გამარჯვებული</span>
              )}
              <div className="compare-hero-img-wrap">
                <img
                  src={phone.image}
                  alt={phone.name}
                  className="compare-hero-img"
                />
              </div>
              <div className="compare-hero-info">
                <div className="compare-hero-top">
                  <h2>{phone.name}</h2>
                  <span
                    className={`condition-badge-inline ${getConditionClass(phone.condition)}`}
                  >
                    მდგომარეობა: {phone.condition}
                  </span>
                </div>
                <p className="compare-hero-specs">{phone.specs}</p>
                <div className="compare-hero-metrics">
                  <div className="metric-box">
                    <span className="metric-label">ფასი</span>
                    <strong className="metric-value">${phone.price}</strong>
                  </div>
                  <div className="metric-box">
                    <span className="metric-label">საშუალო ქულა</span>
                    <strong
                      className={
                        isWinner ? 'metric-value score-winner-text' : 'metric-value'
                      }
                    >
                      {avg !== null ? `${avg} / 10` : '—'}
                    </strong>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        <div className="compare-vs-divider" aria-hidden="true">
          <span>VS</span>
        </div>
      </div>

      {/* Overall winner & Price/Condition comparison */}
      <div className="compare-highlights-grid">
        <div className="highlight-card highlight-winner">
          <span className="highlight-icon">🏆</span>
          <div>
            <span className="highlight-label">საერთო გამარჯვებული</span>
            <strong>
              {overallWinner === 'A' &&
                `${phoneA.name} (${avgA} vs ${avgB})`}
              {overallWinner === 'B' &&
                `${phoneB.name} (${avgB} vs ${avgA})`}
              {overallWinner === 'tie' &&
                `ფრე (${avgA} vs ${avgB})`}
              {overallWinner === 'incomplete' &&
                'შეფასების ქულები არასრულია'}
            </strong>
          </div>
        </div>

        <div className="highlight-card">
          <span className="highlight-icon">💰</span>
          <div>
            <span className="highlight-label">ფასების შედარება</span>
            <strong>{priceResult.label}</strong>
          </div>
        </div>

        <div className="highlight-card">
          <span className="highlight-icon">✨</span>
          <div>
            <span className="highlight-label">მდგომარეობის შედარება</span>
            <strong>{conditionResult.label}</strong>
          </div>
        </div>
      </div>

      {/* Category Scores Table */}
      <section className="compare-table-section">
        <h2 className="section-title">დეტალური ქულების შედარება</h2>
        <div className="compare-table-card">
          <table className="compare-table">
            <thead>
              <tr>
                <th>კატეგორია</th>
                <th>{phoneA.name}</th>
                <th>{phoneB.name}</th>
              </tr>
            </thead>
            <tbody>
              {SCORE_CATEGORIES.map(({ key, label }) => {
                const scoreA = getValidScore(phoneA.scores, key);
                const scoreB = getValidScore(phoneB.scores, key);
                const canCompare = scoreA !== null && scoreB !== null;
                const aWins = canCompare && scoreA > scoreB;
                const bWins = canCompare && scoreB > scoreA;

                return (
                  <tr key={key}>
                    <td className="cat-cell">{label}</td>
                    <td className={aWins ? 'score-cell score-winner' : 'score-cell'}>
                      <div className="score-cell-inner">
                        <span className="score-number">
                          {scoreA !== null ? scoreA : '—'}
                        </span>
                        <div className="score-bar-track" aria-hidden="true">
                          <div
                            className={
                              aWins ? 'score-bar-fill winner' : 'score-bar-fill'
                            }
                            style={{
                              width: `${scoreA !== null ? scoreA * 10 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className={bWins ? 'score-cell score-winner' : 'score-cell'}>
                      <div className="score-cell-inner">
                        <span className="score-number">
                          {scoreB !== null ? scoreB : '—'}
                        </span>
                        <div className="score-bar-track" aria-hidden="true">
                          <div
                            className={
                              bWins ? 'score-bar-fill winner' : 'score-bar-fill'
                            }
                            style={{
                              width: `${scoreB !== null ? scoreB * 10 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}

              <tr className="compare-summary-row">
                <td className="cat-cell">საშუალო ქულა</td>
                <td
                  className={
                    overallWinner === 'A'
                      ? 'score-cell score-winner'
                      : 'score-cell'
                  }
                >
                  <strong>{avgA !== null ? `${avgA} / 10` : '—'}</strong>
                </td>
                <td
                  className={
                    overallWinner === 'B'
                      ? 'score-cell score-winner'
                      : 'score-cell'
                  }
                >
                  <strong>{avgB !== null ? `${avgB} / 10` : '—'}</strong>
                </td>
              </tr>

              <tr>
                <td className="cat-cell">ფასი</td>
                <td
                  className={
                    priceResult.winner === 'A'
                      ? 'score-cell score-winner'
                      : 'score-cell'
                  }
                >
                  <strong>${phoneA.price}</strong>
                </td>
                <td
                  className={
                    priceResult.winner === 'B'
                      ? 'score-cell score-winner'
                      : 'score-cell'
                  }
                >
                  <strong>${phoneB.price}</strong>
                </td>
              </tr>

              <tr>
                <td className="cat-cell">მდგომარეობა</td>
                <td
                  className={
                    conditionResult.winner === 'A'
                      ? 'score-cell score-winner'
                      : 'score-cell'
                  }
                >
                  <span
                    className={`condition-badge-inline ${getConditionClass(phoneA.condition)}`}
                  >
                    {phoneA.condition}
                  </span>
                </td>
                <td
                  className={
                    conditionResult.winner === 'B'
                      ? 'score-cell score-winner'
                      : 'score-cell'
                  }
                >
                  <span
                    className={`condition-badge-inline ${getConditionClass(phoneB.condition)}`}
                  >
                    {phoneB.condition}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Usage Segments */}
      <section className="segments-section">
        <h2 className="section-title">გამოყენების სეგმენტები</h2>
        <div className="segments-grid">
          {USAGE_SEGMENTS.map((segment) => {
            const result = evaluateSegment(segment, phoneA, phoneB);
            return (
              <article key={segment.id} className="segment-card">
                <div className="segment-header">
                  <span className="segment-icon" aria-hidden="true">
                    {segment.icon}
                  </span>
                  <div>
                    <h3>{segment.title}</h3>
                    <span className="segment-subtitle">{segment.subtitle}</span>
                  </div>
                </div>

                <div className="segment-scores-row">
                  <div
                    className={
                      result.winner === 'A'
                        ? 'segment-phone-score winner'
                        : 'segment-phone-score'
                    }
                  >
                    <span>{phoneA.name}</span>
                    <strong>
                      {result.scoreA !== null ? result.scoreA : '—'}
                    </strong>
                  </div>
                  <div
                    className={
                      result.winner === 'B'
                        ? 'segment-phone-score winner'
                        : 'segment-phone-score'
                    }
                  >
                    <span>{phoneB.name}</span>
                    <strong>
                      {result.scoreB !== null ? result.scoreB : '—'}
                    </strong>
                  </div>
                </div>

                <div className="segment-winner-pill">
                  {result.winner === 'A' || result.winner === 'B'
                    ? `🏆 გამარჯვებული: ${result.winnerName}`
                    : result.winner === 'tie'
                      ? '🤝 ფრე'
                      : '⚠️ მონაცემები არასრულია'}
                </div>

                <p className="segment-explanation">{result.explanation}</p>
              </article>
            );
          })}
        </div>
      </section>
    </section>
  );
}

export default ComparePage;
