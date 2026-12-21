import type { Category, Course } from "@/types/course";

export const categories: Category[] = [
  { id: 1, name: "Программирование", slug: "programming" },
  { id: 2, name: "Дизайн", slug: "design" },
  { id: 3, name: "Аналитика", slug: "analytics" },
  { id: 4, name: "Маркетинг", slug: "marketing" },
  { id: 5, name: "Управление", slug: "management" },
];

export const mockCourses: Course[] = [
  {
    id: 1,
    title: "Веб-разработка с нуля",
    description:
      "Изучите основы создания сайтов: HTML, CSS, адаптивную вёрстку и JavaScript. Научитесь создавать полноценные веб-страницы и публиковать их в интернете.",
    category_id: 1,
    level: "Начальный",
    duration: "8 недель",
    provider: "Open Education",
    price: 0,
  },
  {
    id: 2,
    title: "React и разработка современных интерфейсов",
    description:
      "Практический курс по React, компонентному подходу, хукам, управлению состоянием и взаимодействию с API. Подходит разработчикам, знакомым с JavaScript.",
    category_id: 1,
    level: "Средний",
    duration: "6 недель",
    provider: "Frontend School",
    price: 12900,
  },
  {
    id: 3,
    title: "Python для анализа данных",
    description:
      "Освойте Python, библиотеки Pandas и NumPy, визуализацию данных и базовые методы анализа наборов данных.",
    category_id: 3,
    level: "Начальный",
    duration: "10 недель",
    provider: "DataLearn",
    price: 8900,
  },
  {
    id: 4,
    title: "Основы UX/UI-дизайна",
    description:
      "Научитесь исследовать потребности пользователей, проектировать пользовательские сценарии и создавать прототипы интерфейсов в Figma.",
    category_id: 2,
    level: "Начальный",
    duration: "5 недель",
    provider: "Design Lab",
    price: 6500,
  },
  {
    id: 5,
    title: "SQL и базы данных",
    description:
      "Реляционные базы данных, проектирование таблиц, SQL-запросы, JOIN, группировки и оптимизация простых запросов.",
    category_id: 3,
    level: "Начальный",
    duration: "4 недели",
    provider: "DataLearn",
    price: 4900,
  },
  {
    id: 6,
    title: "Цифровой маркетинг",
    description:
      "Стратегия продвижения в интернете, контент-маркетинг, SEO, рекламные кампании и оценка эффективности каналов.",
    category_id: 4,
    level: "Средний",
    duration: "7 недель",
    provider: "Skill Campus",
    price: 7200,
  },
  {
    id: 7,
    title: "TypeScript на практике",
    description:
      "Типизация JavaScript-приложений, интерфейсы, generics, utility types и применение TypeScript в React-проектах.",
    category_id: 1,
    level: "Средний",
    duration: "3 недели",
    provider: "Frontend School",
    price: 5900,
  },
  {
    id: 8,
    title: "Графический дизайн",
    description:
      "Композиция, типографика, цвет, визуальная иерархия и создание графических материалов для цифровых продуктов.",
    category_id: 2,
    level: "Начальный",
    duration: "6 недель",
    provider: "Design Lab",
    price: 5400,
  },
  {
    id: 9,
    title: "Продуктовая аналитика",
    description:
      "Метрики цифровых продуктов, воронки, когортный анализ, A/B-тестирование и формирование аналитических гипотез.",
    category_id: 3,
    level: "Продвинутый",
    duration: "8 недель",
    provider: "Product University",
    price: 14900,
  },
  {
    id: 10,
    title: "Управление IT-проектами",
    description:
      "Основы управления командами разработки, Agile, Scrum, планирование задач, оценка сроков и управление рисками.",
    category_id: 5,
    level: "Средний",
    duration: "5 недель",
    provider: "Product University",
    price: 9900,
  },
  {
    id: 11,
    title: "JavaScript: от основ до DOM",
    description:
      "Переменные, функции, массивы, объекты, асинхронность и работа с DOM. Практика на небольших проектах.",
    category_id: 1,
    level: "Начальный",
    duration: "7 недель",
    provider: "Open Education",
    price: 0,
  },
  {
    id: 12,
    title: "Основы SEO-продвижения",
    description:
      "Техническая оптимизация сайта, семантическое ядро, структура контента и анализ поискового трафика.",
    category_id: 4,
    level: "Начальный",
    duration: "3 недели",
    provider: "Skill Campus",
    price: 3900,
  },
  {
    id: 13,
    title: "Node.js и создание серверных приложений",
    description:
      "Разработка серверной логики на JavaScript, работа с HTTP, маршрутизацией, middleware и REST API.",
    category_id: 1,
    level: "Средний",
    duration: "6 недель",
    provider: "Backend Academy",
  },
  {
    id: 14,
    title: "Основы HTML и CSS",
    description:
      "Структура веб-страниц, семантическая разметка, селекторы, блочная модель и адаптивная вёрстка.",
    category_id: 1,
    level: "Начальный",
    duration: "4 недели",
    provider: "Open Education",
  },
  {
    id: 15,
    title: "Алгоритмы и структуры данных",
    description:
      "Массивы, списки, хеш-таблицы, деревья, сортировки и оценка сложности алгоритмов.",
    category_id: 1,
    level: "Средний",
    duration: "8 недель",
    provider: "Code Practice",
  },
  {
    id: 16,
    title: "Основы Git и GitHub",
    description:
      "Контроль версий, ветки, коммиты, слияние изменений и совместная работа над кодом.",
    category_id: 1,
    level: "Начальный",
    duration: "2 недели",
    provider: "Code Practice",
  },
  {
    id: 17,
    title: "Разработка приложений на Java",
    description:
      "Синтаксис Java, объектно-ориентированное программирование, коллекции и основы Spring.",
    category_id: 1,
    level: "Средний",
    duration: "9 недель",
    provider: "Backend Academy",
  },
  {
    id: 18,
    title: "Основы тестирования ПО",
    description:
      "Виды тестирования, тест-кейсы, чек-листы, поиск дефектов и основы автоматизации.",
    category_id: 1,
    level: "Начальный",
    duration: "5 недель",
    provider: "QA Start",
  },
  {
    id: 19,
    title: "Введение в машинное обучение",
    description:
      "Задачи машинного обучения, подготовка данных, обучение моделей и оценка качества предсказаний.",
    category_id: 3,
    level: "Начальный",
    duration: "8 недель",
    provider: "DataLearn",
  },
  {
    id: 20,
    title: "Визуализация данных в Power BI",
    description:
      "Подключение источников, преобразование данных, построение интерактивных отчётов и дашбордов.",
    category_id: 3,
    level: "Средний",
    duration: "5 недель",
    provider: "Analytics Pro",
  },
  {
    id: 21,
    title: "Excel для аналитиков",
    description:
      "Формулы, сводные таблицы, очистка данных и построение отчётов в Microsoft Excel.",
    category_id: 3,
    level: "Начальный",
    duration: "3 недели",
    provider: "Analytics Pro",
  },
  {
    id: 22,
    title: "Статистика для анализа данных",
    description:
      "Описательная статистика, распределения, проверка гипотез, доверительные интервалы и корреляции.",
    category_id: 3,
    level: "Средний",
    duration: "6 недель",
    provider: "DataLearn",
  },
  {
    id: 23,
    title: "Основы продуктовых метрик",
    description:
      "DAU, MAU, retention, churn, конверсия и другие показатели эффективности цифрового продукта.",
    category_id: 3,
    level: "Средний",
    duration: "4 недели",
    provider: "Product University",
  },
  {
    id: 24,
    title: "Python для автоматизации",
    description:
      "Написание скриптов, работа с файлами, регулярными выражениями и автоматизация рутинных задач.",
    category_id: 1,
    level: "Начальный",
    duration: "4 недели",
    provider: "Code Practice",
  },
  {
    id: 25,
    title: "Веб-дизайн и визуальные системы",
    description:
      "Создание визуального языка сайта, сетки, типографика, компоненты и дизайн-системы.",
    category_id: 2,
    level: "Средний",
    duration: "6 недель",
    provider: "Design Lab",
  },
  {
    id: 26,
    title: "Прототипирование в Figma",
    description:
      "Создание wireframes, интерактивных прототипов, компонентов и подготовка макетов к передаче разработчикам.",
    category_id: 2,
    level: "Начальный",
    duration: "3 недели",
    provider: "Design Lab",
  },
  {
    id: 27,
    title: "Дизайн мобильных приложений",
    description:
      "Паттерны мобильных интерфейсов, навигация, жесты, доступность и проектирование экранов.",
    category_id: 2,
    level: "Средний",
    duration: "5 недель",
    provider: "UX Academy",
  },
  {
    id: 28,
    title: "Исследование пользовательского опыта",
    description:
      "Интервью, опросы, юзабилити-тестирование, анализ поведения и формирование пользовательских сценариев.",
    category_id: 2,
    level: "Средний",
    duration: "4 недели",
    provider: "UX Academy",
  },
  {
    id: 29,
    title: "Иллюстрация для цифровых продуктов",
    description:
      "Основы цифровой иллюстрации, работа с формой, цветом и создание набора графических элементов.",
    category_id: 2,
    level: "Начальный",
    duration: "7 недель",
    provider: "Design Lab",
  },
  {
    id: 30,
    title: "Брендинг и айдентика",
    description:
      "Позиционирование бренда, разработка логотипа, визуальная система и руководство по стилю.",
    category_id: 2,
    level: "Продвинутый",
    duration: "8 недель",
    provider: "Creative School",
  },
  {
    id: 31,
    title: "Контент-маркетинг",
    description:
      "Контент-стратегия, редакционный план, форматы публикаций и оценка эффективности контента.",
    category_id: 4,
    level: "Начальный",
    duration: "4 недели",
    provider: "Skill Campus",
  },
  {
    id: 32,
    title: "Таргетированная реклама",
    description:
      "Сегментация аудитории, настройка рекламных кампаний, креативы и анализ результатов.",
    category_id: 4,
    level: "Средний",
    duration: "5 недель",
    provider: "Marketing Lab",
  },
  {
    id: 33,
    title: "Email-маркетинг",
    description:
      "Сбор базы подписчиков, сегментация, автоматические цепочки писем и метрики рассылок.",
    category_id: 4,
    level: "Средний",
    duration: "3 недели",
    provider: "Marketing Lab",
  },
  {
    id: 34,
    title: "Маркетинговая аналитика",
    description:
      "Анализ рекламных каналов, атрибуция, стоимость привлечения и возврат маркетинговых инвестиций.",
    category_id: 4,
    level: "Продвинутый",
    duration: "6 недель",
    provider: "Analytics Pro",
  },
  {
    id: 35,
    title: "SMM: продвижение в социальных сетях",
    description:
      "Планирование публикаций, работа с сообществом, контент-форматы и оценка вовлечённости.",
    category_id: 4,
    level: "Начальный",
    duration: "4 недели",
    provider: "Skill Campus",
  },
  {
    id: 36,
    title: "Основы PR и коммуникаций",
    description:
      "Работа со СМИ, подготовка информационных поводов, коммуникационная стратегия и репутация бренда.",
    category_id: 4,
    level: "Средний",
    duration: "5 недель",
    provider: "Creative School",
  },
  {
    id: 37,
    title: "Agile и Scrum на практике",
    description:
      "Роли Scrum-команды, спринты, backlog, планирование, ежедневные встречи и ретроспективы.",
    category_id: 5,
    level: "Начальный",
    duration: "3 недели",
    provider: "Product University",
  },
  {
    id: 38,
    title: "Управление продуктом",
    description:
      "Исследование рынка, формирование продуктового видения, roadmap, приоритизация и запуск продукта.",
    category_id: 5,
    level: "Средний",
    duration: "8 недель",
    provider: "Product University",
  },
  {
    id: 39,
    title: "Основы бизнес-анализа",
    description:
      "Сбор требований, моделирование процессов, описание пользовательских историй и критериев приёмки.",
    category_id: 5,
    level: "Средний",
    duration: "6 недель",
    provider: "Business School",
  },
  {
    id: 40,
    title: "Управление командой",
    description:
      "Постановка задач, обратная связь, мотивация, разрешение конфликтов и развитие сотрудников.",
    category_id: 5,
    level: "Средний",
    duration: "5 недель",
    provider: "Business School",
  },
  {
    id: 41,
    title: "Финансовая грамотность для предпринимателей",
    description:
      "Бюджетирование, денежные потоки, прибыль, расходы и базовый финансовый анализ.",
    category_id: 5,
    level: "Начальный",
    duration: "4 недели",
    provider: "Business School",
  },
  {
    id: 42,
    title: "Основы DevOps",
    description:
      "CI/CD, контейнеризация, основы Docker, автоматизация сборки и развёртывания приложений.",
    category_id: 1,
    level: "Средний",
    duration: "7 недель",
    provider: "Backend Academy",
  },
  {
    id: 43,
    title: "Docker для разработчиков",
    description:
      "Создание образов, контейнеры, volumes, сети и запуск многокомпонентных приложений.",
    category_id: 1,
    level: "Средний",
    duration: "3 недели",
    provider: "Backend Academy",
  },
  {
    id: 44,
    title: "Основы кибербезопасности",
    description:
      "Модели угроз, безопасная работа с паролями, уязвимости веб-приложений и базовая защита данных.",
    category_id: 1,
    level: "Начальный",
    duration: "5 недель",
    provider: "Security School",
  },
  {
    id: 45,
    title: "React Native: мобильная разработка",
    description:
      "Создание кроссплатформенных приложений на React Native, навигация, состояние и работа с API.",
    category_id: 1,
    level: "Продвинутый",
    duration: "8 недель",
    provider: "Frontend School",
  },
  {
    id: 46,
    title: "Основы облачных технологий",
    description:
      "Вычислительные ресурсы, хранение данных, сети, виртуальные серверы и принципы облачной архитектуры.",
    category_id: 1,
    level: "Начальный",
    duration: "4 недели",
    provider: "Cloud Skills",
  },
  {
    id: 47,
    title: "A/B-тестирование",
    description:
      "Постановка экспериментов, выбор метрик, оценка статистической значимости и интерпретация результатов.",
    category_id: 3,
    level: "Продвинутый",
    duration: "4 недели",
    provider: "Analytics Pro",
  },
  {
    id: 48,
    title: "SQL для продвинутой аналитики",
    description:
      "Оконные функции, CTE, сложные соединения и оптимизация аналитических запросов.",
    category_id: 3,
    level: "Продвинутый",
    duration: "5 недель",
    provider: "DataLearn",
  },
  {
    id: 49,
    title: "Исследование рынка и аудитории",
    description:
      "Сегментация рынка, конкурентный анализ, портреты клиентов и проверка продуктовых гипотез.",
    category_id: 4,
    level: "Средний",
    duration: "4 недели",
    provider: "Marketing Lab",
  },
  {
    id: 50,
    title: "Публичные выступления и презентации",
    description:
      "Структура выступления, визуализация идей, работа с аудиторией и убедительная подача результатов.",
    category_id: 5,
    level: "Начальный",
    duration: "3 недели",
    provider: "Business School",
  },
];

export function getCourseById(id: number): Course | undefined {
  return mockCourses.find((course) => course.id === id);
}
