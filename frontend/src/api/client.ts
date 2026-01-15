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

const hasCyrillic = (value: string) => /[А-Яа-яЁё]/.test(value);

export async function segmentImage(file: File): Promise<SegmentResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch("/api/v1/segment", {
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
