import { useState } from 'react';
import SimplePdfViewer from './components/SimplePdfViewer';
import AnalysisPanel from './components/AnalysisPanel';
import { HighlightProvider, useHighlight } from './components/HighlightManager';
import './App.css';

const AppContent = () => {
  const { highlightText, targetPage } = useHighlight();
  const [showAnalysis, setShowAnalysis] = useState(true);

  return (
    <div className="app">
      <header className="app-header">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <h1>Maersk Q2 2025 Financial Analysis</h1>
          <button
            className="analysis-toggle"
            onClick={() => setShowAnalysis(!showAnalysis)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: showAnalysis ? '#e74c3c' : '#27ae60',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '600',
            }}
          >
            {showAnalysis ? 'Hide Analysis' : 'Show Analysis'}
          </button>
        </div>
      </header>

      <div className="app-content" style={{ position: 'relative' }}>
        {/* Full-page PDF Viewer */}
        <div className="pdf-fullpage">
          <SimplePdfViewer
            highlightText={highlightText}
            targetPage={targetPage}
          />
        </div>

        {/* Slide-out Analysis Panel */}
        {showAnalysis && (
          <div className="analysis-slide-panel">
            {/* AnalysisPanel should call props.onCitationClick(citationId) when a citation is clicked */}
            <AnalysisPanel />
          </div>
        )}
      </div>
    </div>
  );
};

const App = () => {
  return (
    <HighlightProvider>
      <AppContent />
    </HighlightProvider>
  );
};

export default App;
