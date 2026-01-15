import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Uploader from "./components/Uploader";
import ResultView from "./components/ResultView";
import { segmentImage, SegmentResponse } from "./api/client";

type HealthStatus = "checking" | "online" | "offline";

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SegmentResponse | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [backendStatus, setBackendStatus] = useState<HealthStatus>("checking");
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    let isMounted = true;

    const checkHealth = async () => {
      try {
        const response = await fetch("/health", { cache: "no-store" });
        if (!isMounted) return;
        setBackendStatus(response.ok ? "online" : "offline");
      } catch {
        if (!isMounted) return;
        setBackendStatus("offline");
      }
    };

    checkHealth();
    const interval = window.setInterval(checkHealth, 12000);
    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await segmentImage(file);
      setResult(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const backendLabel = useMemo(() => {
    if (backendStatus === "checking") return "Backend: checking";
    return backendStatus === "online" ? "Backend: online" : "Backend: offline";
  }, [backendStatus]);

  return (
    <div className="app">
      <div className="page">
        <header className="header">
          <div className="brand">
            <div className="logo">
              {!logoError ? (
                <img
                  src="/logo.svg"
                  alt="Corneal Ulcer Segmentation logo"
                  onError={() => setLogoError(true)}
                />
              ) : (
                // TODO: Replace placeholder initials with actual logo in /public/logo.svg
                <span>CU</span>
              )}
            </div>
            <div>
              <h1 className="brand-title">Corneal Ulcer Segmentation</h1>
              <p className="brand-subtitle">
                Upload a corneal image to generate a segmentation overlay.
              </p>
            </div>
          </div>
          <div className="status-badge">
            <span className={`status-dot ${backendStatus}`} aria-hidden="true" />
            <span>{backendLabel}</span>
          </div>
        </header>

        <section className="section">
          <div className="card">
            <Uploader
              file={file}
              onFileChange={setFile}
              onAnalyze={handleAnalyze}
              disabled={loading}
            />
          </div>
          {error && <div className="alert">{error}</div>}
        </section>

        <section className="section">
          <div className="grid-results">
            <ResultView title="Original" image={previewUrl} />
            <ResultView
              title="Overlay"
              image={result ? `data:image/png;base64,${result.overlay_png_base64}` : ""}
            />
          </div>
        </section>

        {result && (
          <section className="section">
            <div className="card">
              <h2 className="result-title">Metrics</h2>
              <div className="metrics-table">
                <div className="metrics-row">
                  <span>Ulcer area ratio</span>
                  <span>{(result.ulcer_area_ratio * 100).toFixed(2)}%</span>
                </div>
                <div className="metrics-row">
                  <span>Ulcer area pixels</span>
                  <span>{result.ulcer_area_px}</span>
                </div>
                <div className="metrics-row">
                  <span>Inference time</span>
                  <span>{result.inference_ms} ms</span>
                </div>
                <div className="metrics-row">
                  <span>Cache hit</span>
                  <span>{result.cache_hit ? "Yes" : "No"}</span>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default App;
