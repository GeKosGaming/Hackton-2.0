interface Props {
  title: string;
  image: string;
}

function ResultView({ title, image }: Props) {
  return (
    <div>
      <h3>{title}</h3>
      {image ? (
        <img
          src={image}
          alt={title}
          style={{ width: "100%", borderRadius: 12, border: "1px solid #e0e0e0" }}
        />
      ) : (
        <div
          style={{
            height: 240,
            border: "1px dashed #c0c0c0",
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#777",
          }}
        >
          No image
        </div>
      )}
    </div>
  );
}

export default ResultView;
