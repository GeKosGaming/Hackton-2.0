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

## Run locally

```bash
docker compose up --build
```

Open the UI at [http://localhost:3000](http://localhost:3000).

## API usage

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

## Troubleshooting

**MODEL_ASSETS_MISSING** means the backend did not find the vendor source or weights.
Expected paths are reported by `/version` and `/api/v1/segment`.

## Notes

The frontend communicates with the backend via `/api/*` through the bundled Nginx
proxy. The backend uses an explicit adapter around the vendor `inference.py` and
keeps model loading on CPU.
