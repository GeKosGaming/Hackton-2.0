import RU from "../i18n/ru";

interface Props {
  title: string;
  image: string;
}

function ResultView({ title, image }: Props) {
  return (
    <div className="card result-card">
      <h3 className="result-title">{title}</h3>
      <div className="image-frame">
        {image ? (
          <img className="result-image" src={image} alt={title} />
        ) : (
          <span>{RU.results.noImage}</span>
        )}
      </div>
    </div>
  );
}

export default ResultView;
