# Прототип сегментации язвы роговицы

Прототип на FastAPI + React для сегментации язвы роговицы с Docker Compose и GitLab CI.

## Модельные ассеты в репозитории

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

## Быстрый старт

```bash
docker compose up --build
```

Откройте UI по адресу [http://localhost:3000](http://localhost:3000).

## Примеры curl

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
curl -F file=@backend/tests/assets/sample1.jpg http://localhost:8000/api/v1/segment
```

Метрики:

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

Настройки качества и постобработки задаются через env (см. `docker-compose.yml`):

- `MODEL_THRESHOLD` (default `0.65`): порог вероятности для бинаризации.
- `MIN_COMPONENT_AREA` (default `800`): удаление связных компонент меньше
  указанной площади в пикселях.
- `MORPH_KERNEL` (default `7`): размер ядра (пиксели) для сглаживания
  морфологическим open+close.

Рекомендации:

- Если маска слишком толстая или пропадает, уменьшите `MODEL_THRESHOLD` или
  `MIN_COMPONENT_AREA`.
- Если видно слишком много шума, увеличьте `MODEL_THRESHOLD` или
  `MIN_COMPONENT_AREA`.

При необходимости можно задавать `MODEL_INPUT_SIZE` для окружения инференса
(используется, если поддерживается моделью).

## Устранение неполадок

**MODEL_ASSETS_MISSING** означает, что бэкенд не нашёл исходники вендора или веса.
Ожидаемые пути возвращаются через `/version` и `/api/v1/segment`.

## Примечания

Фронтенд общается с бэкендом через `/api/*` благодаря прокси Nginx.
Бэкенд использует явный адаптер вокруг вендорского `inference.py` и
держит загрузку модели на CPU.
