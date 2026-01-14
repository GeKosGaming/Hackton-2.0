import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import List


@dataclass(frozen=True)
class Settings:
    base_dir: Path = Path(__file__).resolve().parents[2]
    vendor_src_dir: Path = base_dir / "vendor" / "corneal_ulcer_segmentation" / "src"
    model_path: Path = base_dir / "models" / "model_best_0.pth.tar"
    tests_assets_dir: Path = base_dir / "tests" / "assets"
    max_file_size_mb: int = int(os.getenv("MAX_FILE_SIZE_MB", "15"))
    cache_size: int = int(os.getenv("CACHE_SIZE", "128"))
    input_size: int = int(os.getenv("MODEL_INPUT_SIZE", "512"))
    threshold: float = float(os.getenv("MODEL_THRESHOLD", "0.5"))
    cors_origins: List[str] = field(
        default_factory=lambda: [
            origin.strip()
            for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
            if origin.strip()
        ]
    )
    vendor_modules: List[str] = field(
        default_factory=lambda: [
            name.strip()
            for name in os.getenv(
                "VENDOR_MODULES",
                "inference,predict,segment,segmentation,segmentation_inference,runner",
            ).split(",")
            if name.strip()
        ]
    )
    vendor_model_class: str = os.getenv("VENDOR_MODEL_CLASS", "")
    build_date: str = os.getenv("BUILD_DATE", "dev")
    git_commit: str = os.getenv("GIT_COMMIT", "")


settings = Settings()
