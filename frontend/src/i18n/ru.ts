const RU = {
  appTitle: "Сегментация язвы роговицы",
  appSubtitle: "Загрузите изображение роговицы, чтобы получить сегментацию язвы.",
  logoAlt: "Логотип сегментации язвы роговицы",
  backendStatus: {
    online: "Backend: готов",
    offline: "Backend: нет соединения",
    busy: "Backend: анализ…",
  },
  uploader: {
    title: "Перетащите изображение роговицы сюда",
    subtitle: "PNG или JPG · до 10 МБ",
    selectFile: "Выбрать файл",
    selectedFile: (name: string) => `Выбран файл: ${name}`,
    analyze: "Анализировать",
    analyzing: "Анализируем...",
    notices: {
      lowResolution: "Низкое разрешение может снизить точность сегментации.",
      largeFile: "Большой файл: обработка может занять больше времени.",
    },
  },
  results: {
    original: "Оригинал",
    overlay: "Наложение",
    metrics: "Метрики",
    noImage: "Нет изображения",
    segmenting: "Выполняется сегментация…",
  },
  metrics: {
    ulcerAreaRatio: "Доля поражения",
    ulcerAreaPixels: "Площадь поражения",
    inferenceTime: "Время инференса",
    cacheHit: "Кэш",
    yes: "да",
    no: "нет",
    unitMs: "мс",
    unitPixels: "пикс.",
  },
  metricsTooltips: {
    ulcerAreaRatio: "Ulcer area as a percentage of the image (or cornea area if available).",
    ulcerAreaPixels: "Number of pixels classified as ulcer in the mask.",
    inferenceTime: "Time spent on model inference (CPU).",
    cacheHit: "Result reused from cache for the same input image.",
  },
  errors: {
    selectFile: "Сначала выберите изображение.",
    unexpected: "Непредвиденная ошибка.",
    requestFailed: "Не удалось выполнить запрос.",
    requestFailedWithDetail: (detail: string) => `Ошибка запроса: ${detail}`,
  },
};

export default RU;
