import importlib
import inspect
import logging
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable, Optional

import torch

from app.config import settings

logger = logging.getLogger(__name__)


class ModelAssetsMissing(RuntimeError):
    pass


@dataclass
class VendorAdapter:
    module: Any
    predict_fn: Callable[..., Any]
    load_fn: Optional[Callable[..., Any]] = None
    preprocess_fn: Optional[Callable[..., Any]] = None
    postprocess_fn: Optional[Callable[..., Any]] = None


class ModelManager:
    def __init__(self) -> None:
        self._model: Optional[Any] = None
        self._adapter: Optional[VendorAdapter] = None
        self._loaded = False

    @property
    def loaded(self) -> bool:
        return self._loaded

    def _ensure_assets(self) -> None:
        if not settings.vendor_src_dir.exists():
            raise ModelAssetsMissing(
                f"Vendor src missing at {settings.vendor_src_dir}. "
                "Place the src/ folder from hack2 there."
            )
        if not settings.model_path.exists():
            raise ModelAssetsMissing(
                f"Model weights missing at {settings.model_path}. "
                "Place model_best_0.pth.tar there."
            )

    def _import_vendor_module(self) -> Any:
        sys.path.insert(0, str(settings.vendor_src_dir))
        errors = []
        for module_name in settings.vendor_modules:
            try:
                return importlib.import_module(module_name)
            except Exception as exc:  # noqa: BLE001
                errors.append(f"{module_name}: {exc}")
        raise ModelAssetsMissing(
            "Unable to import vendor module. Tried: "
            + ", ".join(settings.vendor_modules)
            + f". Errors: {errors}"
        )

    def _resolve_adapter(self, module: Any) -> VendorAdapter:
        predict_candidates = ["segment", "predict", "infer", "run_inference"]
        load_candidates = ["load_model", "get_model", "build_model", "create_model"]

        predict_fn = None
        for name in predict_candidates:
            if hasattr(module, name):
                predict_fn = getattr(module, name)
                break

        load_fn = None
        for name in load_candidates:
            if hasattr(module, name):
                load_fn = getattr(module, name)
                break

        preprocess_fn = getattr(module, "preprocess", None)
        postprocess_fn = getattr(module, "postprocess", None)

        if not predict_fn:
            raise ModelAssetsMissing(
                "Vendor module does not expose a predict/segment function. "
                "Define segment/predict/infer in vendor src or set VENDOR_MODULES."
            )

        return VendorAdapter(
            module=module,
            predict_fn=predict_fn,
            load_fn=load_fn,
            preprocess_fn=preprocess_fn,
            postprocess_fn=postprocess_fn,
        )

    def _load_with_class(self, module: Any) -> Any:
        class_name = settings.vendor_model_class
        if not class_name:
            return None
        if not hasattr(module, class_name):
            raise ModelAssetsMissing(
                f"VENDOR_MODEL_CLASS={class_name} not found in vendor module."
            )
        model_cls = getattr(module, class_name)
        model = model_cls()
        state = torch.load(settings.model_path, map_location="cpu")
        if isinstance(state, dict) and "state_dict" in state:
            state = state["state_dict"]
        model.load_state_dict(state)
        model.eval()
        return model

    def load(self) -> None:
        if self._loaded:
            return
        self._ensure_assets()
        module = self._import_vendor_module()
        adapter = self._resolve_adapter(module)
        model = None
        if adapter.load_fn:
            try:
                model = adapter.load_fn(str(settings.model_path))
            except TypeError:
                model = adapter.load_fn(settings.model_path)
        if model is None:
            model = self._load_with_class(module)
        self._model = model
        self._adapter = adapter
        self._loaded = True
        logger.info("Model loaded from %s", settings.model_path)

    def predict(self, image: Any) -> Any:
        if not self._loaded:
            self.load()
        if not self._adapter:
            raise RuntimeError("Model adapter not initialized")
        adapter = self._adapter
        input_data = image
        if adapter.preprocess_fn:
            input_data = adapter.preprocess_fn(image)
        predict_sig = inspect.signature(adapter.predict_fn)
        args = []
        if len(predict_sig.parameters) == 1:
            args = [input_data]
        elif len(predict_sig.parameters) >= 2:
            params = list(predict_sig.parameters.values())
            first_param = params[0]
            second_param = params[1]
            if first_param.name.lower() in {"model", "net", "network"}:
                args = [self._model, input_data]
            elif second_param.name.lower() in {"model", "net", "network"}:
                args = [input_data, self._model]
            elif "weights" in first_param.name or "path" in first_param.name:
                args = [str(settings.model_path), input_data]
            elif "weights" in second_param.name or "path" in second_param.name:
                args = [input_data, str(settings.model_path)]
            else:
                args = [input_data, self._model]
        result = adapter.predict_fn(*args)
        if adapter.postprocess_fn:
            result = adapter.postprocess_fn(result)
        return result
