export interface SegmentResponse {
  mask_png_base64: string;
  overlay_png_base64: string;
  ulcer_area_px: number;
  ulcer_area_ratio: number;
  inference_ms: number;
  input_sha256: string;
  model_path: string;
  cache_hit: boolean;
}

export interface SegmentParams {
  modelThreshold: number;
  minComponentArea: number;
  morphKernel: number;
}

const hasCyrillic = (value: string) => /[А-Яа-яЁё]/.test(value);
const backendUrl = (import.meta.env.VITE_BACKEND_URL ?? "").replace(/\/$/, "");

export const buildBackendUrl = (path: string) => `${backendUrl}${path}`;

export async function segmentImage(file: File, params: SegmentParams): Promise<SegmentResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("model_threshold", String(params.modelThreshold));
  formData.append("min_component_area", String(params.minComponentArea));
  formData.append("morph_kernel", String(params.morphKernel));
  const response = await fetch(buildBackendUrl("/api/v1/segment"), {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const detail = payload?.detail;
    let detailMessage: string | null = null;
    if (typeof detail === "string") {
      detailMessage = detail;
    } else if (detail && typeof detail === "object") {
      if (typeof detail.detail === "string") {
        detailMessage = detail.detail;
      } else {
        detailMessage = JSON.stringify(detail);
      }
    } else if (typeof payload?.message === "string") {
      detailMessage = payload.message;
    }
    if (!detailMessage) {
      throw new Error("Не удалось выполнить запрос.");
    }
    if (hasCyrillic(detailMessage)) {
      throw new Error(detailMessage);
    }
    throw new Error(`Ошибка запроса: ${detailMessage}`);
  }
  return response.json();
}
