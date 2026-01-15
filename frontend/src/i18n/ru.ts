const RU = {
  appTitle: "Сегментация язвы роговицы",
  appSubtitle: "Загрузите изображение роговицы, чтобы получить сегментацию язвы.",
  logoAlt: "Логотип сегментации язвы роговицы",
  backendStatus: {
    checking: "Сервер: проверка",
    online: "Сервер: онлайн",
    offline: "Сервер: офлайн",
  },
  uploader: {
    title: "Перетащите изображение роговицы сюда",
    subtitle: "PNG или JPG · до 10 МБ",
    selectFile: "Выбрать файл",
    selectedFile: (name: string) => `Выбран файл: ${name}`,
    analyze: "Анализировать",
    analyzing: "Анализируем...",
  },
  results: {
    original: "Оригинал",
    overlay: "Наложение",
    metrics: "Метрики",
    noImage: "Нет изображения",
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
  errors: {
    selectFile: "Сначала выберите изображение.",
    unexpected: "Непредвиденная ошибка.",
    requestFailed: "Не удалось выполнить запрос.",
    requestFailedWithDetail: (detail: string) => `Ошибка запроса: ${detail}`,
  },
};

export default RU;
