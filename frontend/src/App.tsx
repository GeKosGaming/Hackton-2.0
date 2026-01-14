import { useEffect, useState } from "react";
import Uploader from "./components/Uploader";
import ResultView from "./components/ResultView";
import { segmentImage, SegmentResponse } from "./api/client";

const containerStyle: React.CSSProperties = {
  fontFamily: "Inter, system-ui, sans-serif",
  padding: "2rem",
  maxWidth: 1200,
  margin: "0 auto",
};

const gridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "1.5rem",
  marginTop: "1.5rem",
};

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SegmentResponse | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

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

  return (
    <div style={containerStyle}>
      <h1>Corneal Ulcer Segmentation</h1>
      <p>Upload a corneal image to generate a segmentation overlay.</p>
      <Uploader
        file={file}
        onFileChange={setFile}
        onAnalyze={handleAnalyze}
        disabled={loading}
      />
      {error && (
        <div style={{ color: "#b00020", marginTop: "1rem" }}>{error}</div>
      )}
      <div style={gridStyle}>
        <ResultView title="Original" image={previewUrl} />
        <ResultView
          title="Overlay"
          image={result ? `data:image/png;base64,${result.overlay_png_base64}` : ""}
        />
      </div>
      {result && (
        <div style={{ marginTop: "1.5rem" }}>
          <h2>Metrics</h2>
          <ul>
            <li>Ulcer area ratio: {(result.ulcer_area_ratio * 100).toFixed(2)}%</li>
            <li>Ulcer area pixels: {result.ulcer_area_px}</li>
            <li>Inference time: {result.inference_ms} ms</li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
