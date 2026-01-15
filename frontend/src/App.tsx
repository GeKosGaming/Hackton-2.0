import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Uploader from "./components/Uploader";
import ResultView from "./components/ResultView";
import { segmentImage, SegmentResponse } from "./api/client";
import RU from "./i18n/ru";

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
      setError(RU.errors.selectFile);
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await segmentImage(file);
      setResult(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : RU.errors.unexpected;
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const backendLabel = useMemo(() => {
    if (backendStatus === "checking") return RU.backendStatus.checking;
    return backendStatus === "online"
      ? RU.backendStatus.online
      : RU.backendStatus.offline;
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
                  alt={RU.logoAlt}
                  onError={() => setLogoError(true)}
                />
              ) : (
                // TODO: Replace placeholder initials with actual logo in /public/logo.svg
                <span>CU</span>
              )}
            </div>
            <div>
              <h1 className="brand-title">{RU.appTitle}</h1>
              <p className="brand-subtitle">
                {RU.appSubtitle}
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
            <ResultView title={RU.results.original} image={previewUrl} />
            <ResultView
              title={RU.results.overlay}
              image={result ? `data:image/png;base64,${result.overlay_png_base64}` : ""}
            />
          </div>
        </section>

        {result && (
          <section className="section">
            <div className="card">
              <h2 className="result-title">{RU.results.metrics}</h2>
              <div className="metrics-table">
                <div className="metrics-row">
                  <span>{RU.metrics.ulcerAreaRatio}</span>
                  <span>{(result.ulcer_area_ratio * 100).toFixed(2)}%</span>
                </div>
                <div className="metrics-row">
                  <span>{RU.metrics.ulcerAreaPixels}</span>
                  <span>
                    {result.ulcer_area_px} {RU.metrics.unitPixels}
                  </span>
                </div>
                <div className="metrics-row">
                  <span>{RU.metrics.inferenceTime}</span>
                  <span>
                    {result.inference_ms} {RU.metrics.unitMs}
                  </span>
                </div>
                <div className="metrics-row">
                  <span>{RU.metrics.cacheHit}</span>
                  <span>{result.cache_hit ? RU.metrics.yes : RU.metrics.no}</span>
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
