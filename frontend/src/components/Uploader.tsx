import { DragEvent, useId, useState } from "react";

interface Props {
  file: File | null;
  onFileChange: (file: File | null) => void;
  onAnalyze: () => void;
  disabled?: boolean;
}

function Uploader({ file, onFileChange, onAnalyze, disabled }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const inputId = useId();

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) {
      onFileChange(dropped);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  return (
    <div className="upload-layout">
      <div
        className={`dropzone ${isDragging ? "is-dragging" : ""}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <p className="dropzone-title">Drag & drop a corneal image</p>
        <p className="dropzone-subtitle">PNG or JPG · Max 10 MB recommended</p>
        <div className="action-row">
          <label className="btn secondary" htmlFor={inputId}>
            Select file
          </label>
          <input
            id={inputId}
            className="file-input"
            type="file"
            accept="image/png,image/jpeg"
            onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
            disabled={disabled}
          />
        </div>
        {file && <div className="file-meta">Selected: {file.name}</div>}
      </div>

      <button className="btn primary" onClick={onAnalyze} disabled={disabled}>
        {disabled ? (
          <>
            <span className="spinner" />
            Analyzing...
          </>
        ) : (
          "Analyze"
        )}
      </button>
    </div>
  );
}

export default Uploader;
