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
    let message = "Request failed";
    if (typeof detail === "string") {
      message = detail;
    } else if (detail && typeof detail === "object") {
      if (typeof detail.detail === "string") {
        message = detail.detail;
      } else {
        message = JSON.stringify(detail);
      }
    } else if (typeof payload?.message === "string") {
      message = payload.message;
    }
    throw new Error(message);
  }
  return response.json();
}
