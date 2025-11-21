import { useState, useEffect, useRef } from "react";
import * as pdfjsLib from "pdfjs-dist/build/pdf";

// ✅ Proper worker config for Vite + pdfjs-dist
// If your pdfjs-dist version has pdf.worker.mjs instead of pdf.worker.min.mjs,
// change the filename below to "pdf.worker.mjs".
const workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

const SimplePdfViewer = ({ highlightText, targetPage }) => {
  // PDF must be in public as /maersk-report.pdf
  const pdfUrl = `${window.location.origin}/maersk-report.pdf`;

  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [scale, setScale] = useState(1.2);
  const [pdfDoc, setPdfDoc] = useState(null);

  const containerRef = useRef(null);

  // When targetPage changes (from citations), navigate there
  useEffect(() => {
    if (targetPage && numPages) {
      const page = Math.min(Math.max(targetPage, 1), numPages);
      setCurrentPage(page);
    }
  }, [targetPage, numPages]);

  // Load PDF
  useEffect(() => {
    let cancelled = false;

    const loadPdf = async () => {
      try {
        setIsLoading(true);
        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        const doc = await loadingTask.promise;
        if (cancelled) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setCurrentPage(1);
      } catch (err) {
        console.error("Failed to load PDF:", err);
        if (!cancelled) {
          setPdfDoc(null);
          setNumPages(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadPdf();

    return () => {
      cancelled = true;
    };
  }, [pdfUrl]);

  // Render whenever page / scale / highlight changes
  useEffect(() => {
    if (pdfDoc && currentPage) {
      renderPage(currentPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdfDoc, currentPage, scale, highlightText]);

  const renderPage = async (pageNumber) => {
    if (!pdfDoc) return;
    try {
      const page = await pdfDoc.getPage(pageNumber);
      const viewport = page.getViewport({ scale });

      const container = containerRef.current;
      if (!container) return;

      // Clear previous canvas
      container.innerHTML = "";

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      canvas.height = viewport.height;
      canvas.width = viewport.width;
      canvas.style.display = "block";
      canvas.style.margin = "0 auto";
      canvas.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
      canvas.style.borderRadius = "4px";
      canvas.style.background = "white";

      container.appendChild(canvas);

      const renderContext = {
        canvasContext: context,
        viewport,
      };

      await page.render(renderContext).promise;

      if (highlightText && highlightText.trim() !== "") {
        await applyTextHighlighting(page, viewport, context, highlightText);
      }
    } catch (err) {
      console.error("Error rendering page:", err);
    }
  };

  const applyTextHighlighting = async (
    page,
    viewport,
    context,
    searchText
  ) => {
    try {
      const textContent = await page.getTextContent();
      const searchLower = searchText.toLowerCase();

      for (const item of textContent.items) {
        const text = item.str || "";
        if (!text) continue;
        if (!text.toLowerCase().includes(searchLower)) continue;

        // Transform text item to viewport coordinates
        const transform = pdfjsLib.Util.transform(
          viewport.transform,
          item.transform
        );
        const x = transform[4];
        const y = transform[5];

        const fontHeight =
          Math.sqrt(transform[2] * transform[2] + transform[3] * transform[3]) ||
          10;
        const textWidth =
          (item.width || text.length * fontHeight * 0.6) * viewport.scale;

        // Convert to canvas coordinate system (origin at top-left)
        const canvasX = x;
        const canvasY = viewport.height - y;

        // Highlight rectangle
        context.save();
        context.globalAlpha = 0.55;
        context.fillStyle = "yellow";
        context.fillRect(
          canvasX - 2,
          canvasY - fontHeight - 2,
          textWidth + 4,
          fontHeight + 4
        );
        context.restore();

        context.strokeStyle = "#e67e22";
        context.lineWidth = 1;
        context.strokeRect(
          canvasX - 2,
          canvasY - fontHeight - 2,
          textWidth + 4,
          fontHeight + 4
        );
      }
    } catch (err) {
      console.error("Error applying highlighting:", err);
    }
  };

  const navigateToPage = (pageNumber) => {
    if (!numPages) return;
    if (pageNumber >= 1 && pageNumber <= numPages) {
      setCurrentPage(pageNumber);
    }
  };

  const nextPage = () => {
    if (numPages && currentPage < numPages) {
      navigateToPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      navigateToPage(currentPage - 1);
    }
  };

  const handlePageInput = (e) => {
    const value = e.target.value;
    const page = parseInt(value, 10);
    if (!Number.isNaN(page)) setCurrentPage(page);
  };

  const goToPage = () => {
    if (!numPages || !currentPage) return;
    const clamped = Math.min(Math.max(Number(currentPage), 1), numPages);
    setCurrentPage(clamped);
  };

  const quickNavigate = (pageNumber) => {
    navigateToPage(pageNumber);
  };

  const displayPageNumber = currentPage || 1;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        background: "#f8f9fa",
      }}
    >
      {/* Header bar (your style) */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1rem",
          background: "white",
          borderBottom: "1px solid #dee2e6",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          flexShrink: 0,
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        <div>
          <h3 style={{ margin: 0, color: "#2c3e50", fontSize: "1.25rem" }}>
            Maersk Q2 2025 Report
          </h3>
          <p
            style={{
              margin: "0.25rem 0 0 0",
              color: "#666",
              fontSize: "0.85rem",
            }}
          >
            Page {displayPageNumber} {numPages && `of ${numPages}`}
            {targetPage && ` • Citation: Page ${targetPage}`}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          {/* Zoom controls */}
          <div
            style={{ display: "flex", gap: "0.25rem", alignItems: "center" }}
          >
            <button
              onClick={() =>
                setScale((prev) => Math.max(0.5, prev - 0.2))
              }
              style={{
                padding: "0.3rem 0.5rem",
                backgroundColor: "#95a5a6",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "0.75rem",
              }}
            >
              −
            </button>
            <span
              style={{
                fontSize: "0.75rem",
                color: "#2c3e50",
                fontWeight: "bold",
                minWidth: "45px",
                textAlign: "center",
              }}
            >
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={() =>
                setScale((prev) => Math.min(3.0, prev + 0.2))
              }
              style={{
                padding: "0.3rem 0.5rem",
                backgroundColor: "#95a5a6",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "0.75rem",
              }}
            >
              +
            </button>
          </div>

          {/* Navigation */}
          <button
            onClick={prevPage}
            disabled={displayPageNumber <= 1}
            style={{
              padding: "0.4rem 0.8rem",
              backgroundColor:
                displayPageNumber <= 1 ? "#bdc3c7" : "#3498db",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor:
                displayPageNumber <= 1 ? "not-allowed" : "pointer",
              fontSize: "0.85rem",
            }}
          >
            ← Prev
          </button>

          <div
            style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}
          >
            <input
              type="number"
              value={displayPageNumber}
              onChange={handlePageInput}
              onKeyDown={(e) => e.key === "Enter" && goToPage()}
              style={{
                width: "50px",
                padding: "0.2rem",
                border: "1px solid #ddd",
                borderRadius: "4px",
                textAlign: "center",
                fontSize: "0.85rem",
              }}
              min="1"
              max={numPages || 1}
            />
            <span style={{ fontSize: "0.75rem", color: "#666" }}>
              / {numPages || "?"}
            </span>
          </div>

          <button
            onClick={nextPage}
            disabled={!numPages || displayPageNumber >= numPages}
            style={{
              padding: "0.4rem 0.8rem",
              backgroundColor:
                !numPages || displayPageNumber >= numPages
                  ? "#bdc3c7"
                  : "#3498db",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor:
                !numPages || displayPageNumber >= numPages
                  ? "not-allowed"
                  : "pointer",
              fontSize: "0.85rem",
            }}
          >
            Next →
          </button>

          {/* Quick nav buttons */}
          <div
            style={{
              display: "flex",
              gap: "0.25rem",
              margin: "0 0.5rem",
            }}
          >
            <button
              onClick={() => quickNavigate(3)}
              style={{
                padding: "0.3rem 0.5rem",
                backgroundColor: "#9b59b6",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "0.75rem",
              }}
              title="Page 3: EBITDA Highlights"
            >
              P3
            </button>
            <button
              onClick={() => quickNavigate(5)}
              style={{
                padding: "0.3rem 0.5rem",
                backgroundColor: "#9b59b6",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "0.75rem",
              }}
              title="Page 5: EBITDA Review"
            >
              P5
            </button>
            <button
              onClick={() => quickNavigate(15)}
              style={{
                padding: "0.3rem 0.5rem",
                backgroundColor: "#e74c3c",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "0.75rem",
              }}
              title="Page 15: Gain on sale of non-current assets"
            >
              P15
            </button>
          </div>

          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "0.4rem 0.8rem",
              backgroundColor: "#27ae60",
              color: "white",
              textDecoration: "none",
              borderRadius: "4px",
              fontWeight: "600",
              fontSize: "0.85rem",
            }}
          >
            Open Full
          </a>
        </div>
      </div>

      {/* Main viewer area */}
      <div
        style={{
          flex: 1,
          position: "relative",
          background: "#f8f9fa",
          overflow: "auto",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "1rem",
        }}
      >
        {isLoading && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(255, 255, 255, 0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            <div
              style={{
                background: "white",
                padding: "2rem 3rem",
                borderRadius: "12px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                display: "flex",
                alignItems: "center",
                gap: "1.5rem",
                border: "2px solid #3498db",
              }}
            >
              <div
                style={{
                  width: "30px",
                  height: "30px",
                  border: "3px solid #f3f3f3",
                  borderTop: "3px solid #3498db",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                }}
              />
              <div>
                <div
                  style={{
                    fontWeight: "bold",
                    color: "#2c3e50",
                    fontSize: "1.1rem",
                  }}
                >
                  Loading PDF...
                </div>
                {numPages && (
                  <div
                    style={{
                      color: "#666",
                      fontSize: "0.9rem",
                      marginTop: "0.25rem",
                    }}
                  >
                    Page {displayPageNumber} of {numPages}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div
          id="pdf-container"
          ref={containerRef}
          style={{
            textAlign: "center",
            minHeight: "400px",
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
          }}
        >
          {!pdfDoc && !isLoading && (
            <div
              style={{
                textAlign: "center",
                padding: "3rem",
                color: "#e74c3c",
                background: "white",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                margin: "2rem",
              }}
            >
              <h3 style={{ color: "#c0392b", marginBottom: "1rem" }}>
                PDF Not Loaded
              </h3>
              <p>Unable to load the PDF document.</p>
              <p
                style={{
                  fontFamily: "monospace",
                  background: "#f8f9fa",
                  padding: "0.5rem",
                  borderRadius: "4px",
                  margin: "1rem 0",
                }}
              >
                {pdfUrl}
              </p>
              <button
                onClick={() => window.location.reload()}
                style={{
                  padding: "0.5rem 1rem",
                  backgroundColor: "#3498db",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  marginTop: "1rem",
                }}
              >
                Retry Loading
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom status bar */}
      {highlightText && highlightText.trim() !== "" && (
        <div
          style={{
            background: "linear-gradient(135deg, #fff3cd, #ffeaa7)",
            padding: "0.5rem 1rem",
            borderTop: "2px solid #ffd700",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.9rem",
              color: "#856404",
              gap: "0.5rem",
            }}
          >
            <span style={{ fontWeight: "bold" }}>📍</span>
            <span>
              Highlighting: "{highlightText}" on Page {displayPageNumber}
            </span>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default SimplePdfViewer;
