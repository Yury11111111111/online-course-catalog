# API-контракт Frontend ↔ Backend

Статус: предварительный. Перед реализацией Backend контракт нужно подтвердить обоим участникам. Frontend-клиент находится в `src/lib/api.ts`.

## Общие правила

- Базовый URL задаётся через `NEXT_PUBLIC_API_BASE_URL`.
- Все тела запросов и успешные ответы — JSON (`Content-Type: application/json`).
- Идентификаторы курсов и категорий — числа.
- Для ошибок используется единый формат:

```json
{
  "error": {
    "code": "COURSE_NOT_FOUND",
    "message": "Курс не найден"
  }
}
```

## Типы данных

### Category

```json
{
  "id": 1,
  "name": "Программирование",
  "slug": "programming"
}
```

### Course

```json
{
  "id": 1,
  "title": "Веб-разработка с нуля",
  "description": "Изучите HTML, CSS и JavaScript...",
  "category_id": 1,
  "level": "Начальный",
  "duration": "8 недель",
  "provider": "Open Education",
  "url": "https://example.com/course",
  "price": 0
}
```

`level`: `Начальный` | `Средний` | `Продвинутый`. Поля `url` и `price` могут быть `null` или отсутствовать. `category` как вложенный объект необязателен: Frontend использует `category_id`.

## Endpoints

### GET `/api/courses`

Получить каталог. Query-параметры:

- `q` — поиск по названию и описанию;
- `category_id` — идентификатор категории;
- `level` — уровень курса.

Ответ: массив `Course`.

### GET `/api/courses/:id`

Получить один курс. Ответ: объект `Course`. Если курс не найден — HTTP 404.

### POST `/api/courses`

Создать курс. Тело:

```json
{
  "title": "Веб-разработка с нуля",
  "description": "Описание курса",
  "category_id": 1,
  "level": "Начальный",
  "duration": "8 недель",
  "provider": "Open Education",
  "url": "https://example.com/course",
  "price": 0
}
```

Ответ: созданный объект `Course` (желательно HTTP 201).

### PUT `/api/courses/:id`

Обновить курс. Тело имеет ту же структуру, что и у POST. Ответ: обновлённый объект `Course`.

### GET `/api/categories`

Ответ: массив `Category`.

### POST `/api/ai/classify`

Предложить категорию по названию и описанию. Тело:

```json
{
  "title": "Веб-разработка с нуля",
  "description": "Курс по HTML, CSS и JavaScript"
}
```

Ответ:

```json
{
  "category_id": 1,
  "category": "Программирование",
  "confidence": 0.91
}
```

`confidence` необязателен. Backend должен проверить, что `category_id` существует.

### POST `/api/ai/search`

Семантический поиск. Тело:

```json
{
  "query": "Хочу научиться создавать сайты"
}
```

Ответ: массив `Course`, отсортированный по релевантности (от наиболее подходящего к менее подходящему). Если Backend захочет возвращать оценку релевантности, контракт нужно отдельно согласовать до изменения формата.

## Требования к Backend

- Валидировать входные данные на сервере.
- Ограничить длину `title`, `description` и `query`.
- Возвращать корректные HTTP-статусы.
- Для AI endpoints обрабатывать таймаут, недоступность модели и некорректный ответ.
- Ограничить частоту AI-запросов.
- Не отправлять секреты AI-провайдера на Frontend.
