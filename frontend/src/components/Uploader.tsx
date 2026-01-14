import { DragEvent } from "react";

interface Props {
  file: File | null;
  onFileChange: (file: File | null) => void;
  onAnalyze: () => void;
  disabled?: boolean;
}

const uploaderStyle: React.CSSProperties = {
  border: "2px dashed #9aa0a6",
  padding: "1.5rem",
  borderRadius: "12px",
  textAlign: "center",
  background: "#f8f9fa",
};

function Uploader({ file, onFileChange, onAnalyze, disabled }: Props) {
  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) {
      onFileChange(dropped);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  return (
    <div>
      <div style={uploaderStyle} onDrop={handleDrop} onDragOver={handleDragOver}>
        <p>Drag & drop an image here or click to select.</p>
        <input
          type="file"
          accept="image/png,image/jpeg"
          onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
          disabled={disabled}
        />
        {file && <p>Selected: {file.name}</p>}
      </div>
      <button
        style={{ marginTop: "1rem", padding: "0.6rem 1.2rem" }}
        onClick={onAnalyze}
        disabled={disabled}
      >
        {disabled ? "Analyzing..." : "Analyze"}
      </button>
    </div>
  );
}

export default Uploader;
