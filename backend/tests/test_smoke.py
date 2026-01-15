from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.config import settings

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
        )
    assert response.status_code == 200
    payload = response.json()
    assert payload["mask_png_base64"]
    assert payload["overlay_png_base64"]
    assert payload["cache_hit"] is False

    with sample_path.open("rb") as handle:
        cached_response = client.post(
            "/api/v1/segment",
            files={"file": (sample_path.name, handle, "image/jpeg")},
        )
    assert cached_response.status_code == 200
    cached_payload = cached_response.json()
    assert cached_payload["cache_hit"] is True
