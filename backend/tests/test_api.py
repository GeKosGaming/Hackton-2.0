from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_version():
    response = client.get("/version")
    assert response.status_code == 200
    payload = response.json()
    assert "model_loaded" in payload
    assert "model_path" in payload
    assert "inference_config" in payload


@pytest.mark.skipif(
    not Path(settings.tests_assets_dir / "sample1.jpg").exists(),
    reason="sample image not available",
)
@pytest.mark.skipif(
    not settings.model_path.exists() or not settings.vendor_src_dir.exists(),
    reason="model assets missing",
)
def test_segment_sample():
    sample_path = settings.tests_assets_dir / "sample1.jpg"
    with sample_path.open("rb") as handle:
        response = client.post(
            "/api/v1/segment",
            files={"file": (sample_path.name, handle, "image/jpeg")},
            data={
                "model_threshold": "0.6",
                "min_component_area": "500",
                "morph_kernel": "7",
            },
        )
    assert response.status_code == 200
    payload = response.json()
    assert payload["mask_png_base64"]
    assert payload["overlay_png_base64"]
