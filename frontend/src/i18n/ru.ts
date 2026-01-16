const RU = {
  appTitle: "Сегментация язвы роговицы",
  appSubtitle: "Загрузите снимок роговицы, чтобы получить маску язвы.",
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
    ulcerAreaPixels: "Площадь язвы (пиксели)",
    inferenceTime: "Время инференса",
    cacheHit: "Кэширование",
    yes: "да",
    no: "нет",
    unitMs: "мс",
    unitPixels: "пикс.",
  },
  metricsTooltips: {
    ulcerAreaRatio: "Отношение площади язвы к площади роговицы на изображении.",
    ulcerAreaPixels: "Число пикселей, отмеченных моделью как язва.",
    inferenceTime: "Время работы модели на CPU без учёта загрузки.",
    cacheHit: "Использовался ли кэш для этого изображения.",
  },
  parameters: {
    title: "Параметры инференса",
    subtitle: "Настройте постобработку для сглаживания и фильтрации шума.",
    modelThreshold: "MODEL_THRESHOLD (порог)",
    minComponentArea: "MIN_COMPONENT_AREA (мин. площадь)",
    morphKernel: "MORPH_KERNEL (ядро)",
    unitPercent: "доля",
    unitPixels: "пикс.",
    morphKernelHint: "Используется нечётный размер ядра.",
  },
  parametersTooltips: {
    modelThreshold: "Порог вероятности для бинаризации маски (0–1).",
    minComponentArea: "Минимальная площадь связной компоненты, чтобы оставить её в маске.",
    morphKernel: "Размер ядра морфологического сглаживания (open + close).",
  },
  errors: {
    selectFile: "Сначала выберите изображение.",
    unexpected: "Непредвиденная ошибка.",
    requestFailed: "Не удалось выполнить запрос.",
    requestFailedWithDetail: (detail: string) => `Ошибка запроса: ${detail}`,
  },
};

export default RU;
