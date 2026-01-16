# Прототип сегментации язвы роговицы / Corneal Ulcer Segmentation Prototype

## Русская версия

Прототип на FastAPI + React для сегментации язвы роговицы с Docker Compose и GitLab CI/CD.

### Модельные ассеты в репозитории

Файлы модели уже лежат здесь:

```
hack2-main/corneal_ulcer_segmentation/
  inference.py
  src/
  weights/
```

Бэкенд по умолчанию использует `hack2-main/corneal_ulcer_segmentation/inference.py` и
`hack2-main/corneal_ulcer_segmentation/weights/model_best_0.pth.tar`.
Если нужно заменить веса, подмените файл внутри `weights/` новым чекпоинтом
(или обновите `backend/app/config.py`).

### Быстрый старт

1. Проверьте `VITE_BACKEND_URL` в `.env` (по умолчанию `http://localhost:8000`).
2. Запустите сервисы:

```bash
docker compose up --build
```

Откройте UI по адресу [http://localhost:3000](http://localhost:3000).

### Переменные окружения

* `VITE_BACKEND_URL` — адрес бэкенда, используется фронтендом и в `docker-compose.yml`.
* `MODEL_THRESHOLD` — порог вероятности для бинаризации (default `0.65`).
* `MIN_COMPONENT_AREA` — минимальная площадь компоненты (default `800`).
* `MORPH_KERNEL` — размер ядра сглаживания (default `7`).

Параметры `MODEL_THRESHOLD`, `MIN_COMPONENT_AREA` и `MORPH_KERNEL` можно передавать на
`/api/v1/segment` через `multipart/form-data` (поля `model_threshold`,
`min_component_area`, `morph_kernel`).

### Примеры curl

Проверка здоровья:

```bash
curl http://localhost:8000/health
```

Информация о версии:

```bash
curl http://localhost:8000/version
```

Сегментация изображения:

```bash
curl -F file=@backend/tests/assets/sample1.jpg \
  -F model_threshold=0.6 \
  -F min_component_area=500 \
  -F morph_kernel=7 \
  http://localhost:8000/api/v1/segment
```

Метрики:

```bash
curl http://localhost:8000/metrics
```

### Описание метрик

* **Доля поражения** — отношение площади язвы к площади роговицы.
* **Площадь язвы** — число пикселей, отмеченных моделью.
* **Время инференса** — время работы модели на CPU без учёта загрузки.
* **Кэширование** — был ли использован кэш (да/нет).

### Тесты

```bash
# Бэкенд
cd backend
pytest

# Фронтенд
cd ../frontend
npm install
npm test
```

## English version

Prototype built with FastAPI + React for corneal ulcer segmentation using Docker Compose and GitLab CI/CD.

### Model assets in the repository

Model files are stored here:

```
hack2-main/corneal_ulcer_segmentation/
  inference.py
  src/
  weights/
```

The backend uses `hack2-main/corneal_ulcer_segmentation/inference.py` and
`hack2-main/corneal_ulcer_segmentation/weights/model_best_0.pth.tar` by default.
To replace the weights, swap the file inside `weights/` or update `backend/app/config.py`.

### Quick start

1. Check `VITE_BACKEND_URL` in `.env` (default is `http://localhost:8000`).
2. Start services:

```bash
docker compose up --build
```

Open the UI at [http://localhost:3000](http://localhost:3000).

### Environment variables

* `VITE_BACKEND_URL` — backend URL consumed by the frontend and `docker-compose.yml`.
* `MODEL_THRESHOLD` — probability threshold (default `0.65`).
* `MIN_COMPONENT_AREA` — minimum component area (default `800`).
* `MORPH_KERNEL` — smoothing kernel size (default `7`).

`MODEL_THRESHOLD`, `MIN_COMPONENT_AREA`, and `MORPH_KERNEL` can be sent to
`/api/v1/segment` via `multipart/form-data` fields (`model_threshold`,
`min_component_area`, `morph_kernel`).

### curl examples

Health check:

```bash
curl http://localhost:8000/health
```

Version info:

```bash
curl http://localhost:8000/version
```

Segmentation request:

```bash
curl -F file=@backend/tests/assets/sample1.jpg \
  -F model_threshold=0.6 \
  -F min_component_area=500 \
  -F morph_kernel=7 \
  http://localhost:8000/api/v1/segment
```

Metrics:

```bash
curl http://localhost:8000/metrics
```

### Metrics description

* **Ulcer ratio** — ulcer area divided by cornea area.
* **Ulcer area** — number of pixels predicted as ulcer.
* **Inference time** — CPU inference time without upload time.
* **Caching** — whether cache was used (yes/no).

### Tests

```bash
# Backend
cd backend
pytest

# Frontend
cd ../frontend
npm install
npm test
```
