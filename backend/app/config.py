import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import List


def _resolve_base_dir() -> Path:
    env_root = os.getenv("APP_BASE_DIR")
    if env_root:
        return Path(env_root).resolve()
    config_path = Path(__file__).resolve()
    candidates = [config_path.parent, *config_path.parents]
    for parent in candidates:
        if (parent / "hack2-main" / "corneal_ulcer_segmentation").exists():
            return parent
    if len(config_path.parents) > 1:
        return config_path.parents[1]
    return config_path.parent


@dataclass(frozen=True)
class Settings:
    base_dir: Path = _resolve_base_dir()
    vendor_root: Path = base_dir / "hack2-main" / "corneal_ulcer_segmentation"
    vendor_src_dir: Path = vendor_root / "src"
    vendor_inference_path: Path = vendor_root / "inference.py"
    model_path: Path = vendor_root / "weights" / "model_best_0.pth.tar"
    tests_assets_dir: Path = base_dir / "backend" / "tests" / "assets"
    max_file_size_mb: int = int(os.getenv("MAX_FILE_SIZE_MB", "15"))
    cache_size: int = int(os.getenv("CACHE_SIZE", "128"))
    cors_origins: List[str] = field(
        default_factory=lambda: [
            origin.strip()
            for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
            if origin.strip()
        ]
    )
    build_date: str = os.getenv("BUILD_DATE", "dev")
    git_commit: str = os.getenv("GIT_COMMIT", "")


settings = Settings()
