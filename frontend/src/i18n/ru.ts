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
    ulcerAreaPixels: "Площадь язвы (пиксели)",
    inferenceTime: "Время инференса",
    cacheHit: "Кэширование",
    yes: "да",
    no: "нет",
    unitMs: "мс",
    unitPixels: "пикс.",
  },
  metricsTooltips: {
    ulcerAreaRatio: "Доля площади язвы относительно общей площади изображения роговицы.",
    ulcerAreaPixels: "Количество пикселей, отнесённых моделью к зоне язвы.",
    inferenceTime: "Время работы модели на CPU без учёта загрузки файла.",
    cacheHit: "Повторный результат был получен из кэша для того же изображения.",
  },
  errors: {
    selectFile: "Сначала выберите изображение.",
    unexpected: "Непредвиденная ошибка.",
    requestFailed: "Не удалось выполнить запрос.",
    requestFailedWithDetail: (detail: string) => `Ошибка запроса: ${detail}`,
  },
};

export default RU;
