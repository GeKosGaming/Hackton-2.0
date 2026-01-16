interface InfoLabelProps {
  label: string;
  tooltip: string;
  accent?: boolean;
}

function InfoLabel({ label, tooltip, accent }: InfoLabelProps) {
  return (
    <div className={`info-label ${accent ? "accent" : ""}`}>
      {accent && <span className="info-indicator" aria-hidden="true" />}
      <span>{label}</span>
      <span className="tooltip" tabIndex={0} role="button" aria-label={`${label} info`}>
        ⓘ
        <span className="tooltip-content">{tooltip}</span>
      </span>
    </div>
  );
}

export default InfoLabel;
