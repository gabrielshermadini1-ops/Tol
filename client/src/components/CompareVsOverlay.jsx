function CompareVsOverlay({ phoneA, phoneB }) {
  if (!phoneA || !phoneB) return null;

  return (
    <div
      className="vs-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="ტელეფონების შედარება იწყება"
    >
      <div className="vs-stage">
        <div className="vs-phone-card vs-left">
          <div className="vs-phone-img-wrap">
            <img src={phoneA.image} alt={phoneA.name} className="vs-phone-img" />
          </div>
          <h3>{phoneA.name}</h3>
          <span className="vs-phone-price">${phoneA.price}</span>
        </div>

        <div className="vs-emblem" aria-hidden="true">
          <span>VS</span>
        </div>

        <div className="vs-phone-card vs-right">
          <div className="vs-phone-img-wrap">
            <img src={phoneB.image} alt={phoneB.name} className="vs-phone-img" />
          </div>
          <h3>{phoneB.name}</h3>
          <span className="vs-phone-price">${phoneB.price}</span>
        </div>
      </div>

      <p className="vs-status-text">მზადდება დეტალური შედარება...</p>
      <div className="vs-progress-track" aria-hidden="true">
        <div className="vs-progress-fill" />
      </div>
    </div>
  );
}

export default CompareVsOverlay;
