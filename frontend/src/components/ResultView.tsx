import RU from "../i18n/ru";

interface Props {
  title: string;
  image: string;
  hoverImage?: string;
  enableHoverSwap?: boolean;
  isLoading?: boolean;
  loadingText?: string;
}

function ResultView({
  title,
  image,
  hoverImage,
  enableHoverSwap,
  isLoading,
  loadingText,
}: Props) {
  const shouldShowHoverSwap = Boolean(enableHoverSwap && image && hoverImage);

  return (
    <div className="card result-card">
      <h3 className="result-title">{title}</h3>
      <div className={`image-frame ${shouldShowHoverSwap ? "hover-swap" : ""}`}>
        {image ? (
          shouldShowHoverSwap ? (
            <div className="image-stack">
              <img className="result-image base" src={hoverImage} alt={title} />
              <img className="result-image overlay" src={image} alt={title} />
            </div>
          ) : (
            <img className="result-image" src={image} alt={title} />
          )
        ) : (
          <span>{RU.results.noImage}</span>
        )}
        {isLoading && (
          <div className="image-overlay" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>{loadingText}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResultView;
