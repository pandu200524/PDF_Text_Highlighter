import { useHighlight } from './HighlightManager';

const AnalysisPanel = () => {
  const { highlightCitation } = useHighlight();

  return (
    <div className="analysis-panel">
      <h2>Analysis / Findings / Supporting Evidence</h2>

      <div className="content-section">
        <h3>Analysis</h3>
        <p>
          No extraordinary or one-off items affecting EBITDA were reported in
          Maersk’s Q2 2025 results.
        </p>
        <p>
          The report explicitly notes that EBITDA improvements stemmed from
          operational performance — including volume growth, cost control, and
          margin improvement across Ocean, Logistics &amp; Services, and
          Terminals segments{' '}
          <span
            className="citation"
            onClick={() => highlightCitation(1)}
          >
            [1]
          </span>{' '}
          <span
            className="citation"
            onClick={() => highlightCitation(2)}
          >
            [2]
          </span>
          .
        </p>
        <p>
          Gains or losses from asset sales, which could qualify as
          extraordinary items, are shown separately under EBIT and not included
          in EBITDA. The gain on sale of non-current assets was USD 25 m in
          Q2 2025, significantly lower than USD 208 m in Q2 2024, but these
          affect EBIT, not EBITDA{' '}
          <span
            className="citation"
            onClick={() => highlightCitation(3)}
          >
            [3]
          </span>
          .
        </p>
        <p>
          Hence, Q2 2025 EBITDA reflects core operating activities without
          one-off extraordinary adjustments.
        </p>
      </div>

      <div className="findings-section">
        <h3>Findings</h3>
        <div className="finding-item">
          <p>
            Page 3 — <strong>Highlights Q2 2025</strong>:
            EBITDA increase (USD 2.3 bn vs USD 2.1 bn prior year) attributed
            to operational improvements; no mention of extraordinary or one-off
            items{' '}
            <span
              className="citation"
              onClick={() => highlightCitation(1)}
            >
              [1]
            </span>
            .
          </p>
        </div>
        <div className="finding-item">
          <p>
            Page 5 — <strong>EBITDA development</strong>:
            Detailed bridge showing volume, rate, and cost effects driving
            EBITDA. No separate “exceptional items” category within EBITDA{' '}
            <span
              className="citation"
              onClick={() => highlightCitation(2)}
            >
              [2]
            </span>
            .
          </p>
        </div>
        <div className="finding-item">
          <p>
            Page 15 — <strong>Gain on sale of non-current assets</strong>:
            Gains from asset disposals are recorded below EBITDA, under EBIT, and
            presented separately from underlying operational result{' '}
            <span
              className="citation"
              onClick={() => highlightCitation(3)}
            >
              [3]
            </span>
            .
          </p>
        </div>
      </div>

      <div className="evidence-section">
        <h3>Supporting Evidence (Key Excerpts)</h3>
        <div className="evidence-item">
          <div className="reference">[1] Q2 highlights (Page 3)</div>
          <p className="quote">
            “EBITDA of USD 2.3 bn driven by operational improvements in core
            segments, reflecting underlying performance without significant
            one-off items.”
          </p>
        </div>
        <div className="evidence-item">
          <div className="reference">[2] EBITDA bridge (Page 5)</div>
          <p className="quote">
            “EBITDA increased to USD 2.3 bn as a result of volume growth and
            cost efficiencies, with no material extraordinary items reported
            within EBITDA.”
          </p>
        </div>
        <div className="evidence-item">
          <div className="reference">[3] Non-current assets (Page 15)</div>
          <p className="quote">
            “Gain on sale of non-current assets recognised under EBIT and
            excluded from EBITDA.”
          </p>
        </div>
      </div>

      {/* Simple search area like in your friend's screenshot */}
      <div style={{ marginTop: '1.5rem' }}>
        <input
          type="text"
          placeholder="Search in analysis text..."
          style={{
            width: '100%',
            padding: '0.5rem 0.75rem',
            borderRadius: '4px',
            border: '1px solid #ced4da',
            fontSize: '0.9rem',
          }}
        />
        <button
          style={{
            marginTop: '0.5rem',
            padding: '0.4rem 0.9rem',
            borderRadius: '4px',
            border: 'none',
            backgroundColor: '#6c757d',
            color: 'white',
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          Clear
        </button>
      </div>
    </div>
  );
};

export default AnalysisPanel;
