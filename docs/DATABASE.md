# База данных и модель данных

## Файл базы

Используется встроенный SQLite через `node:sqlite`. Путь задаётся переменной `CATALOG_DB`. Значение по умолчанию — `data/catalog.sqlite`.

Каталог создаётся автоматически перед первым запросом к базе.

SQLite включённые режимы:

- `busy_timeout = 5000`;
- `foreign_keys = ON`;
- транзакция при создании схемы и начальных данных.

## Таблица `categories`

```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL
) STRICT;
```

Фактические идентификаторы:

| id | name | slug |
|---:|---|---|
| 1 | Программирование | `programming` |
| 2 | Дизайн | `design` |
| 3 | Аналитика | `analytics` |
| 4 | Маркетинг | `marketing` |
| 5 | Управление | `management` |

## Таблица `courses`

```sql
CREATE TABLE courses (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  level TEXT NOT NULL CHECK(level IN ('Начальный','Средний','Продвинутый')),
  duration TEXT NOT NULL,
  provider TEXT NOT NULL,
  url TEXT,
  price REAL CHECK(price >= 0)
) STRICT;
```

Поле `category_id` является внешним ключом к `categories.id`.

Индекс:

```sql
CREATE INDEX courses_filter ON courses(category_id, level);
```

## Тип `Course`

```typescript
interface Course {
  id: number;
  title: string;
  description: string;
  category_id: number;
  category?: Category;
  level: "Начальный" | "Средний" | "Продвинутый";
  duration: string;
  provider: string;
  url?: string | null;
  price?: number | null;
}
```

## Операции

`src/server/db.ts` содержит функции:

- `listCategories()` — список категорий;
- `listCourses(filters)` — фильтрация по категории, уровню и тексту;
- `findCourse(id)` — поиск курса по идентификатору;
- `saveCourse(input, id?)` — создание или замена курса.

SQL-запросы параметризованы. При редактировании обновляются все поля курса, а не только одно изменённое.

## Поиск текста

Фильтры категории и уровня выполняются в SQLite. Текстовый поиск выполняется в Node.js после получения строк из SQLite, поскольку встроенная `lower()` SQLite не гарантирует поддержку кириллицы.

Поиск проверяет:

- название;
- описание;
- платформу или автора.

## Резервное копирование

Перед копированием остановите приложение. Затем скопируйте файл базы:

```powershell
Copy-Item data/catalog.sqlite data/catalog-backup.sqlite
```

Для базы из переменной `CATALOG_DB` копируйте именно этот файл.

