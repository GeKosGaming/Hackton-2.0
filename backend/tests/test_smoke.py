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
