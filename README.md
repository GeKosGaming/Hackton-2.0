# Corneal Ulcer Segmentation Prototype

FastAPI + React prototype for corneal ulcer segmentation with Docker Compose and GitLab CI.

## Model assets in this repo

Model vendor files are already present under:

```
hack2-main/corneal_ulcer_segmentation/
  inference.py
  src/
  weights/
```

The backend uses `hack2-main/corneal_ulcer_segmentation/inference.py` plus
`hack2-main/corneal_ulcer_segmentation/weights/model_best_0.pth.tar` by default.
If you need to swap weights, replace the file inside `weights/` with the new
checkpoint (or update `backend/app/config.py`).

## Быстрый старт

```bash
docker compose up --build
```

Open the UI at [http://localhost:3000](http://localhost:3000).

## Примеры curl

Health check:

```bash
curl http://localhost:8000/health
```

Version info:

```bash
curl http://localhost:8000/version
```

Segment an image:

```bash
curl -F file=@backend/tests/assets/sample1.jpg http://localhost:8000/api/v1/segment
```

Metrics:

```bash
curl http://localhost:8000/metrics
```

## Интеграция в платформу

Основной поток интеграции:

- `/health` — проверка доступности сервиса.
- `/version` — проверка готовности модели и параметров инференса.
- `/api/v1/segment` — основной endpoint сегментации (multipart file). Возвращает
  `mask_png_base64`, `overlay_png_base64`, метрики поражения, а также
  `cache_hit` и диагностические поля.
- `/metrics` — базовые in-memory метрики по запросам.

В UI сервис используется через `/api/*` (прокси Nginx).

## Тюнинг качества

Настройки качества/постобработки задаются через env (см. `docker-compose.yml`):

- `MODEL_THRESHOLD` (default `0.65`): probability threshold for binarization.
- `MIN_COMPONENT_AREA` (default `800`): remove connected components smaller than
  this pixel area.
- `MORPH_KERNEL` (default `7`): kernel size (pixels) for morphological
  open+close smoothing.

При необходимости можно задавать `MODEL_INPUT_SIZE` для окружения инференса
(используется, если поддерживается моделью).

## Post-processing controls

The backend applies a lightweight post-processing step after inference to reduce
false positives (tear film glare/branches) and smooth edges. You can tune it via
environment variables (see `docker-compose.yml`):

- `MODEL_THRESHOLD` (default `0.65`): probability threshold for binarization.
- `MIN_COMPONENT_AREA` (default `800`): remove connected components smaller than
  this pixel area.
- `MORPH_KERNEL` (default `7`): kernel size (pixels) for morphological
  open+close smoothing.

Recommendations:

- If the mask is too thick or disappearing, lower `MODEL_THRESHOLD` or
  `MIN_COMPONENT_AREA`.
- If you see too much noise, raise `MODEL_THRESHOLD` or `MIN_COMPONENT_AREA`.

## Troubleshooting

**MODEL_ASSETS_MISSING** means the backend did not find the vendor source or weights.
Expected paths are reported by `/version` and `/api/v1/segment`.

## Notes

The frontend communicates with the backend via `/api/*` through the bundled Nginx
proxy. The backend uses an explicit adapter around the vendor `inference.py` and
keeps model loading on CPU.
