import { DragEvent, useId, useState } from "react";
import RU from "../i18n/ru";

interface Props {
  file: File | null;
  onFileChange: (file: File | null) => void;
  onAnalyze: () => void;
  disabled?: boolean;
  notices?: string[];
}

function Uploader({ file, onFileChange, onAnalyze, disabled, notices }: Props) {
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
        <p className="dropzone-title">{RU.uploader.title}</p>
        <p className="dropzone-subtitle">{RU.uploader.subtitle}</p>
        <div className="action-row">
          <label className="btn secondary" htmlFor={inputId}>
            {RU.uploader.selectFile}
          </label>
          <input
            id={inputId}
            className="file-input"
            type="file"
            accept="image/png,image/jpeg"
            aria-label={RU.uploader.selectFile}
            onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
            disabled={disabled}
          />
        </div>
        {file && <div className="file-meta">{RU.uploader.selectedFile(file.name)}</div>}
        {notices && notices.length > 0 && (
          <div className="notice-list" role="status">
            {notices.map((notice) => (
              <div key={notice} className="notice">
                {notice}
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="btn primary" onClick={onAnalyze} disabled={disabled}>
        {disabled ? (
          <>
            <span className="spinner" />
            {RU.uploader.analyzing}
          </>
        ) : (
          RU.uploader.analyze
        )}
      </button>
    </div>
  );
}

export default Uploader;
