# Corneal Ulcer Segmentation Prototype

FastAPI + React prototype for corneal ulcer segmentation with Docker Compose and GitLab CI.

## Where to place model assets

After cloning this repo, add the following files exactly at these paths:

```
backend/vendor/corneal_ulcer_segmentation/src/...
backend/models/model_best_0.pth.tar
backend/tests/assets/sample1.jpg
```

The backend loads the vendor `src/` folder dynamically. If the assets are missing, `/version` will show `model_loaded=false` and `/api/v1/segment` will return `MODEL_ASSETS_MISSING` with the expected paths.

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

Segment an image:

```bash
curl -F file=@backend/tests/assets/sample1.jpg http://localhost:8000/api/v1/segment
```

## Troubleshooting

**MODEL_ASSETS_MISSING** means the backend did not find the vendor source or weights. Confirm you placed:

- `backend/vendor/corneal_ulcer_segmentation/src` (from the hack2 repo)
- `backend/models/model_best_0.pth.tar`

## Configuration (optional)

If your vendor module uses a different entry point, set env vars when running the backend:

- `VENDOR_MODULES`: comma-separated module list (default: `inference,predict,segment,segmentation,segmentation_inference,runner`)
- `VENDOR_MODEL_CLASS`: class name to instantiate if no `load_model` is provided
- `MODEL_INPUT_SIZE`: default resize size when falling back to generic preprocessing (default 512)
- `MODEL_THRESHOLD`: sigmoid threshold for mask binarization (default 0.5)

In Docker Compose, you can add these to the backend service `environment` list.
