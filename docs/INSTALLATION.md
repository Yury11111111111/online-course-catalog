# Установка и запуск

## Требования

- Windows или другая поддерживаемая Node.js-среда;
- Node.js 24 и npm;
- дисковое пространство для локальной embedding-модели;
- интернет при первоначальной загрузке модели или при использовании GigaChat;
- права записи в каталог проекта или в отдельный путь `CATALOG_DB`.

Проверка Node.js:

```powershell
node -v
npm.cmd -v
```

Для Node.js должна использоваться актуальная 24-я версия, поддерживающая встроенный модуль `node:sqlite`.

## Установка зависимостей

```powershell
cd C:\путь\к\online-course-catalog
npm.cmd ci
```

## Переменные окружения

Скопируйте пример при необходимости:

```powershell
Copy-Item .env.example .env.local
```

Основные параметры:

| Переменная | Назначение | Значение по умолчанию |
|---|---|---|
| `CATALOG_DB` | Путь к файлу SQLite | `data/catalog.sqlite` |
| `NEXT_PUBLIC_USE_MOCK_DATA` | Mock-режим в браузере | выключен при любом значении кроме `true` |
| `NEXT_PUBLIC_API_BASE_URL` | Внешний базовый адрес API | пустая строка |
| `GIGACHAT_AUTH_KEY` | ключ авторизации GigaChat на сервере | не задан |
| `GIGACHAT_SCOPE` | scope OAuth GigaChat | `GIGACHAT_API_PERS` |
| `GIGACHAT_CHAT_MODEL` | модель GigaChat для классификации | `GigaChat-3-Ultra` |

Не добавляйте ключи GigaChat в переменные с префиксом `NEXT_PUBLIC_`.

## Режим разработки

Останавливайте предыдущее приложение перед запуском новой версии:

```powershell
npm.cmd run dev -- -H 127.0.0.1
```

Откройте `http://127.0.0.1:3000`.

Не запускайте одновременно `npm run dev` и `npm run build` в одном каталоге: Next.js использует общий `.next`.

## Production-сборка

Перед сборкой остановите dev-сервер:

```powershell
npm.cmd run build
npm.cmd start -- -H 127.0.0.1 -p 3000
```

## Отдельная база для проверки

PowerShell:

```powershell
$env:CATALOG_DB = "data/check.sqlite"
npm.cmd run dev -- -H 127.0.0.1
```

Переменная действительна только в текущем окне PowerShell. Значение следует задавать заново после перезапуска окна.

## Инициализация данных

При первом обращении к базе создаются:

- таблицы `categories` и `courses`;
- 5 категорий;
- 50 демонстрационных курсов.

Повторная инициализация не перезаписывает существующие записи.

