import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import App from "../App";
import RU from "../i18n/ru";

const createDeferred = () => {
  let resolve: (value: Response) => void = () => undefined;
  const promise = new Promise<Response>((innerResolve) => {
    resolve = innerResolve;
  });
  return { promise, resolve };
};

const mockHealthResponse = () =>
  Promise.resolve({
    ok: true,
    json: async () => ({ status: "ok" }),
  } as Response);

describe("App", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows loader while analysis is running", async () => {
    const deferred = createDeferred();
    const fetchMock = vi.fn().mockImplementationOnce(mockHealthResponse).mockReturnValueOnce(
      deferred.promise,
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);

    const input = screen.getByLabelText(RU.uploader.selectFile) as HTMLInputElement;
    const file = new File(["dummy"], "sample.jpg", { type: "image/jpeg" });
    await userEvent.upload(input, file);
    await userEvent.click(screen.getByRole("button", { name: RU.uploader.analyze }));

    expect(screen.getByText(RU.uploader.analyzing)).toBeInTheDocument();
    expect(screen.getByText(RU.results.segmenting)).toBeInTheDocument();

    deferred.resolve({
      ok: true,
      json: async () => ({
        mask_png_base64: "test",
        overlay_png_base64: "test",
        ulcer_area_px: 1200,
        ulcer_area_ratio: 0.12,
        inference_ms: 123,
        input_sha256: "hash",
        model_path: "/tmp/model",
        cache_hit: false,
      }),
    } as Response);

    await waitFor(() =>
      expect(screen.getByText(RU.results.metrics)).toBeInTheDocument(),
    );
  });

  it("renders metrics after successful response", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(mockHealthResponse)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          mask_png_base64: "mask",
          overlay_png_base64: "overlay",
          ulcer_area_px: 3200,
          ulcer_area_ratio: 0.24,
          inference_ms: 321,
          input_sha256: "hash",
          model_path: "/tmp/model",
          cache_hit: true,
        }),
      } as Response);
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);

    const input = screen.getByLabelText(RU.uploader.selectFile) as HTMLInputElement;
    const file = new File(["dummy"], "sample.jpg", { type: "image/jpeg" });
    await userEvent.upload(input, file);
    await userEvent.click(screen.getByRole("button", { name: RU.uploader.analyze }));

    expect(await screen.findByText(RU.metrics.cacheHit)).toBeInTheDocument();
    expect(screen.getByText(`${RU.metrics.yes}`)).toBeInTheDocument();
    expect(screen.getByText(`3200 ${RU.metrics.unitPixels}`)).toBeInTheDocument();
  });

  it("updates parameter sliders", async () => {
    const fetchMock = vi.fn().mockImplementationOnce(mockHealthResponse);
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);

    const thresholdSlider = screen.getByTestId("slider-model-threshold") as HTMLInputElement;
    const areaSlider = screen.getByTestId("slider-min-component-area") as HTMLInputElement;
    const kernelSlider = screen.getByTestId("slider-morph-kernel") as HTMLInputElement;

    expect(thresholdSlider.value).toBe("0.65");
    expect(areaSlider.value).toBe("800");
    expect(kernelSlider.value).toBe("7");

    fireEvent.change(thresholdSlider, { target: { value: "0.75" } });
    fireEvent.change(areaSlider, { target: { value: "1200" } });
    fireEvent.change(kernelSlider, { target: { value: "9" } });

    expect(thresholdSlider.value).toBe("0.75");
    expect(areaSlider.value).toBe("1200");
    expect(kernelSlider.value).toBe("9");
  });
});
