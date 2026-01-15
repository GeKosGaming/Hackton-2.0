from dataclasses import dataclass, field
from threading import Lock
from typing import Dict


@dataclass
class MetricsTracker:
    total_requests: int = 0
    total_errors: int = 0
    cache_hits: int = 0
    total_inference_ms: float = 0.0
    inference_count: int = 0
    _lock: Lock = field(default_factory=Lock, init=False, repr=False)

    def record_request(self) -> None:
        with self._lock:
            self.total_requests += 1

    def record_error(self) -> None:
        with self._lock:
            self.total_errors += 1

    def record_result(self, inference_ms: float, cache_hit: bool) -> None:
        with self._lock:
            if cache_hit:
                self.cache_hits += 1
            else:
                self.total_inference_ms += inference_ms
                self.inference_count += 1

    def snapshot(self) -> Dict[str, float]:
        with self._lock:
            avg = (
                self.total_inference_ms / self.inference_count
                if self.inference_count
                else 0.0
            )
            return {
                "total_requests": self.total_requests,
                "total_errors": self.total_errors,
                "cache_hits": self.cache_hits,
                "avg_inference_ms": round(avg, 2),
            }


metrics_tracker = MetricsTracker()
