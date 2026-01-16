import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Uploader from "./components/Uploader";
import ResultView from "./components/ResultView";
import { buildBackendUrl, segmentImage, SegmentResponse } from "./api/client";
import RU from "./i18n/ru";
import InfoLabel from "./components/InfoLabel";
import ParameterControls from "./components/ParameterControls";

type HealthStatus = "online" | "offline";
type DisplayStatus = "online" | "offline" | "busy";

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SegmentResponse | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [backendStatus, setBackendStatus] = useState<HealthStatus>("offline");
  const [logoError, setLogoError] = useState(false);
  const [qualityNotices, setQualityNotices] = useState<string[]>([]);
  const [modelThreshold, setModelThreshold] = useState(0.65);
  const [minComponentArea, setMinComponentArea] = useState(800);
  const [morphKernel, setMorphKernel] = useState(7);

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
        const response = await fetch(buildBackendUrl("/health"), { cache: "no-store" });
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

  useEffect(() => {
    if (!file) {
      setQualityNotices([]);
      return;
    }

    const notices: string[] = [];
    if (file.size > 10 * 1024 * 1024) {
      notices.push(RU.uploader.notices.largeFile);
    }
    setQualityNotices(notices);

    const image = new Image();
    const url = URL.createObjectURL(file);
    let isMounted = true;

    image.onload = () => {
      if (!isMounted) return;
      const minSide = Math.min(image.width, image.height);
      if (minSide < 600) {
        setQualityNotices((current) => [
          ...new Set([...current, RU.uploader.notices.lowResolution]),
        ]);
      }
      URL.revokeObjectURL(url);
    };

    image.onerror = () => {
      if (!isMounted) return;
      URL.revokeObjectURL(url);
    };

    image.src = url;
    return () => {
      isMounted = false;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const handleAnalyze = async () => {
    if (!file) {
      setError(RU.errors.selectFile);
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await segmentImage(file, {
        modelThreshold,
        minComponentArea,
        morphKernel,
      });
      setResult(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : RU.errors.unexpected;
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const displayStatus: DisplayStatus = useMemo(() => {
    if (backendStatus === "offline") return "offline";
    return loading ? "busy" : "online";
  }, [backendStatus, loading]);

  const backendLabel = useMemo(() => {
    if (displayStatus === "busy") return RU.backendStatus.busy;
    return displayStatus === "online"
      ? RU.backendStatus.online
      : RU.backendStatus.offline;
  }, [displayStatus]);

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
            <span className={`status-dot ${displayStatus}`} aria-hidden="true" />
            <span>{backendLabel}</span>
          </div>
        </header>

        <section className="section">
          <div className="grid-controls">
            <div className="card">
              <Uploader
                file={file}
                onFileChange={setFile}
                onAnalyze={handleAnalyze}
                disabled={loading}
                notices={qualityNotices}
              />
            </div>
            <div className="card">
              <ParameterControls
                modelThreshold={modelThreshold}
                minComponentArea={minComponentArea}
                morphKernel={morphKernel}
                onModelThresholdChange={setModelThreshold}
                onMinComponentAreaChange={setMinComponentArea}
                onMorphKernelChange={setMorphKernel}
              />
            </div>
          </div>
          {error && <div className="alert">{error}</div>}
        </section>

        <section className="section">
          <div className="grid-results">
            <ResultView title={RU.results.original} image={previewUrl} />
            <ResultView
              title={RU.results.overlay}
              image={result ? `data:image/png;base64,${result.overlay_png_base64}` : ""}
              hoverImage={previewUrl}
              enableHoverSwap
              isLoading={loading}
              loadingText={RU.results.segmenting}
            />
          </div>
        </section>

        {result && (
          <section className="section">
            <div className="card">
              <h2 className="result-title">{RU.results.metrics}</h2>
              <div className="metrics-grid">
                <div className="metric-card">
                  <InfoLabel
                    label={RU.metrics.ulcerAreaRatio}
                    tooltip={RU.metricsTooltips.ulcerAreaRatio}
                    accent
                  />
                  <span className="metric-value accent">
                    {(result.ulcer_area_ratio * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="metric-card">
                  <InfoLabel
                    label={RU.metrics.ulcerAreaPixels}
                    tooltip={RU.metricsTooltips.ulcerAreaPixels}
                  />
                  <span>
                    {result.ulcer_area_px} {RU.metrics.unitPixels}
                  </span>
                </div>
                <div className="metric-card">
                  <InfoLabel
                    label={RU.metrics.inferenceTime}
                    tooltip={RU.metricsTooltips.inferenceTime}
                  />
                  <span>
                    {result.inference_ms} {RU.metrics.unitMs}
                  </span>
                </div>
                <div className="metric-card">
                  <InfoLabel
                    label={RU.metrics.cacheHit}
                    tooltip={RU.metricsTooltips.cacheHit}
                  />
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
