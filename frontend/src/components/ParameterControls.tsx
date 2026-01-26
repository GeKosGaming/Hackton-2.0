import InfoLabel from "./InfoLabel";
import RU from "../i18n/ru";

interface Props {
  modelThreshold: number;
  minComponentArea: number;
  morphKernel: number;
  onModelThresholdChange: (value: number) => void;
  onMinComponentAreaChange: (value: number) => void;
  onMorphKernelChange: (value: number) => void;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const parseNumberInput = (raw: string, fallback: number) => {
  const normalized = raw.replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : fallback;
};

function ParameterControls({
  modelThreshold,
  minComponentArea,
  morphKernel,
  onModelThresholdChange,
  onMinComponentAreaChange,
  onMorphKernelChange,
}: Props) {
  return (
    <div className="controls">
      <div className="controls-header">
        <h2 className="result-title">{RU.parameters.title}</h2>
        <p className="controls-subtitle">{RU.parameters.subtitle}</p>
      </div>
      <div className="control-group">
        <InfoLabel
          label={RU.parameters.modelThreshold}
          tooltip={RU.parametersTooltips.modelThreshold}
        />
        <div className="control-inputs">
          <input
            aria-label={RU.parameters.modelThreshold}
            data-testid="slider-model-threshold"
            type="range"
            min={0.1}
            max={0.95}
            step={0.01}
            value={modelThreshold}
            onChange={(event) =>
              onModelThresholdChange(
                clamp(
                  parseNumberInput(event.target.value, modelThreshold),
                  0.1,
                  0.95,
                ),
              )
            }
          />
          <input
            aria-label={`${RU.parameters.modelThreshold} ${RU.parameters.unitPercent}`}
            type="number"
            min={0.1}
            max={0.95}
            step={0.01}
            value={modelThreshold}
            onChange={(event) =>
              onModelThresholdChange(
                clamp(
                  parseNumberInput(event.target.value, modelThreshold),
                  0.1,
                  0.95,
                ),
              )
            }
          />
          <span className="control-unit">{RU.parameters.unitPercent}</span>
        </div>
      </div>

      <div className="control-group">
        <InfoLabel
          label={RU.parameters.minComponentArea}
          tooltip={RU.parametersTooltips.minComponentArea}
        />
        <div className="control-inputs">
          <input
            aria-label={RU.parameters.minComponentArea}
            data-testid="slider-min-component-area"
            type="range"
            min={0}
            max={5000}
            step={50}
            value={minComponentArea}
            onChange={(event) =>
              onMinComponentAreaChange(
                clamp(
                  parseNumberInput(event.target.value, minComponentArea),
                  0,
                  5000,
                ),
              )
            }
          />
          <input
            aria-label={`${RU.parameters.minComponentArea} ${RU.parameters.unitPixels}`}
            type="number"
            min={0}
            max={5000}
            step={50}
            value={minComponentArea}
            onChange={(event) =>
              onMinComponentAreaChange(
                clamp(
                  parseNumberInput(event.target.value, minComponentArea),
                  0,
                  5000,
                ),
              )
            }
          />
          <span className="control-unit">{RU.parameters.unitPixels}</span>
        </div>
      </div>

      <div className="control-group">
        <InfoLabel
          label={RU.parameters.morphKernel}
          tooltip={RU.parametersTooltips.morphKernel}
        />
        <div className="control-inputs">
          <input
            aria-label={RU.parameters.morphKernel}
            data-testid="slider-morph-kernel"
            type="range"
            min={1}
            max={31}
            step={2}
            value={morphKernel}
            onChange={(event) =>
              onMorphKernelChange(
                clamp(
                  parseNumberInput(event.target.value, morphKernel),
                  1,
                  31,
                ),
              )
            }
          />
          <input
            aria-label={`${RU.parameters.morphKernel} ${RU.parameters.unitPixels}`}
            type="number"
            min={1}
            max={31}
            step={2}
            value={morphKernel}
            onChange={(event) =>
              onMorphKernelChange(
                clamp(
                  parseNumberInput(event.target.value, morphKernel),
                  1,
                  31,
                ),
              )
            }
          />
          <span className="control-unit">{RU.parameters.unitPixels}</span>
        </div>
        <p className="control-hint">{RU.parameters.morphKernelHint}</p>
      </div>
    </div>
  );
}

export default ParameterControls;
