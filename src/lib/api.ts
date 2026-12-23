import { categories, mockCourses } from "@/lib/mock-data";

import type {
  ApiError,
  Category,
  Course,
  CourseFilters,
  CourseInput,
} from "@/types/course";

// Адрес Backend
const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";

// Если значение false, используем настоящий Backend
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

// Название хранилища в браузере
const STORAGE_KEY = "course-atlas-courses-v1";

// Получение курсов из localStorage
function getSavedCourses(): Course[] {
  if (typeof window === "undefined") {
    return mockCourses;
  }

  try {
    const savedCourses = localStorage.getItem(STORAGE_KEY);

    if (savedCourses) {
      return JSON.parse(savedCourses) as Course[];
    }
  } catch {
    return mockCourses;
  }

  return mockCourses;
}

// Сохранение курсов в localStorage
function saveCourses(courses: Course[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
  }
}

// Функция для запросов к Backend
async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(API_URL + url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    let error: ApiError | null;

    try {
      error = await response.json();
    } catch {
      error = null;
    }

    if (error?.message) {
      throw new Error(error.message);
    }

    throw new Error("Ошибка сервера: " + response.status);
  }

  return response.json() as Promise<T>;
}

// Обычный поиск и фильтрация в mock-режиме
function searchMockCourses(filters: CourseFilters = {}): Course[] {
  const courses = getSavedCourses();

  return courses.filter((course) => {
    // Поиск по названию, описанию и платформе
    const searchText = filters.q?.toLowerCase().trim() || "";

    const courseText = (
      course.title +
      " " +
      course.description +
      " " +
      course.provider
    ).toLowerCase();

    if (searchText && !courseText.includes(searchText)) {
      return false;
    }

    // Фильтр по категории
    if (filters.categoryId && course.category_id !== filters.categoryId) {
      return false;
    }

    // Фильтр по уровню
    if (filters.level && course.level !== filters.level) {
      return false;
    }

    return true;
  });
}

// Получить список курсов
export async function getCourses(
  filters: CourseFilters = {},
): Promise<Course[]> {
  if (USE_MOCK) {
    return searchMockCourses(filters);
  }

  const params = new URLSearchParams();

  if (filters.q) {
    params.set("q", filters.q);
  }

  if (filters.categoryId) {
    params.set("category_id", String(filters.categoryId));
  }

  if (filters.level) {
    params.set("level", filters.level);
  }

  const query = params.toString();

  return apiRequest<Course[]>("/api/courses" + (query ? "?" + query : ""));
}

// Получить один курс по ID
export async function getCourse(id: number): Promise<Course> {
  if (USE_MOCK) {
    const courses = getSavedCourses();
    const course = courses.find((item) => item.id === id);

    if (!course) {
      throw new Error("Курс не найден");
    }

    return course;
  }

  return apiRequest<Course>("/api/courses/" + id);
}

// Получить список категорий
export async function getCategories(): Promise<Category[]> {
  if (USE_MOCK) {
    return categories;
  }

  return apiRequest<Category[]>("/api/categories");
}

// Добавить новый курс
export async function createCourse(input: CourseInput): Promise<Course> {
  if (USE_MOCK) {
    const courses = getSavedCourses();

    const category = categories.find((item) => item.id === input.category_id);

    const newCourse: Course = {
      ...input,
      id: Date.now(),
      category: category,
    };

    courses.unshift(newCourse);
    saveCourses(courses);

    return newCourse;
  }

  return apiRequest<Course>("/api/courses", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// Изменить существующий курс
export async function updateCourse(
  id: number,
  input: CourseInput,
): Promise<Course> {
  if (USE_MOCK) {
    const courses = getSavedCourses();

    const index = courses.findIndex((course) => course.id === id);

    if (index === -1) {
      throw new Error("Курс не найден");
    }

    const category = categories.find((item) => item.id === input.category_id);

    const updatedCourse: Course = {
      ...courses[index],
      ...input,
      category: category,
    };

    courses[index] = updatedCourse;
    saveCourses(courses);

    return updatedCourse;
  }

  return apiRequest<Course>("/api/courses/" + id, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

// Определить категорию курса с помощью ИИ
export async function classifyCourse(
  title: string,
  description: string,
): Promise<{
  category_id: number;
  category: string;
  confidence?: number;
}> {
  if (USE_MOCK) {
    const text = (title + " " + description).toLowerCase();

    let category = categories[0];

    if (text.includes("дизайн") || text.includes("figma")) {
      category = categories[1];
    } else if (
      text.includes("аналит") ||
      text.includes("данных") ||
      text.includes("sql")
    ) {
      category = categories[2];
    } else if (
      text.includes("маркет") ||
      text.includes("реклам") ||
      text.includes("seo")
    ) {
      category = categories[3];
    } else if (
      text.includes("управлен") ||
      text.includes("проект") ||
      text.includes("команд")
    ) {
      category = categories[4];
    }

    return {
      category_id: category.id,
      category: category.name,
      confidence: 0.78,
    };
  }

  return apiRequest("/api/ai/classify", {
    method: "POST",
    body: JSON.stringify({
      title: title,
      description: description,
    }),
  });
}

// Семантический поиск курсов
export async function semanticSearch(query: string): Promise<Course[]> {
  if (USE_MOCK) {
    const searchText = query.toLowerCase();
    let words: string[] = [];

    if (searchText.includes("сайт") || searchText.includes("веб")) {
      words = ["веб", "html", "css", "javascript", "react"];
    } else if (searchText.includes("дан") || searchText.includes("аналит")) {
      words = ["данных", "аналит", "sql", "python"];
    } else {
      words = searchText.split(" ").filter((word) => word.length > 3);
    }

    const courses = getSavedCourses();
    const result: Course[] = [];

    for (const course of courses) {
      const courseText = (
        course.title +
        " " +
        course.description
      ).toLowerCase();

      let matches = 0;

      for (const word of words) {
        if (courseText.includes(word)) {
          matches++;
        }
      }

      if (matches > 0) {
        result.push(course);
      }
    }

    return result.slice(0, 8);
  }

  return apiRequest<Course[]>("/api/ai/search", {
    method: "POST",
    body: JSON.stringify({
      query: query,
    }),
  });
}
