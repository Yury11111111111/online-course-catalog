import { categories, mockCourses } from "@/lib/mock-data";
import type {
  ApiError,
  Category,
  Course,
  CourseFilters,
  CourseInput,
} from "@/types/course";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "";
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";
const MOCK_STORAGE_KEY = "course-atlas-courses-v1";

function readMockCourses(): Course[] {
  if (typeof window === "undefined") return mockCourses;
  try {
    const stored = window.localStorage.getItem(MOCK_STORAGE_KEY);
    return stored ? (JSON.parse(stored) as Course[]) : mockCourses;
  } catch {
    return mockCourses;
  }
}

function writeMockCourses(courses: Course[]): void {
  if (typeof window !== "undefined")
    window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(courses));
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiError | null;
    throw new Error(
      body?.error?.message ?? `Ошибка запроса: ${response.status}`,
    );
  }

  return response.json() as Promise<T>;
}

function filterMockCourses(filters: CourseFilters = {}): Course[] {
  const query = filters.q?.trim().toLocaleLowerCase("ru");
  return readMockCourses().filter((course) => {
    const matchesQuery =
      !query ||
      `${course.title} ${course.description} ${course.provider}`
        .toLocaleLowerCase("ru")
        .includes(query);
    const matchesCategory =
      !filters.categoryId || course.category_id === filters.categoryId;
    const matchesLevel = !filters.level || course.level === filters.level;
    return matchesQuery && matchesCategory && matchesLevel;
  });
}

export async function getCourses(
  filters: CourseFilters = {},
): Promise<Course[]> {
  if (USE_MOCK) return filterMockCourses(filters);
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.categoryId) params.set("category_id", String(filters.categoryId));
  if (filters.level) params.set("level", filters.level);
  return request<Course[]>(`/api/courses${params.size ? `?${params}` : ""}`);
}

export async function getCourse(id: number): Promise<Course> {
  if (USE_MOCK) {
    const course = readMockCourses().find((item) => item.id === id);
    if (!course) throw new Error("Курс не найден");
    return course;
  }
  return request<Course>(`/api/courses/${id}`);
}

export async function getCategories(): Promise<Category[]> {
  if (USE_MOCK) return categories;
  return request<Category[]>("/api/categories");
}

export async function createCourse(input: CourseInput): Promise<Course> {
  if (USE_MOCK) {
    const current = readMockCourses();
    const created: Course = {
      ...input,
      id: Date.now(),
      category: categories.find((item) => item.id === input.category_id),
    };
    writeMockCourses([created, ...current]);
    return created;
  }
  return request<Course>("/api/courses", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateCourse(
  id: number,
  input: CourseInput,
): Promise<Course> {
  if (USE_MOCK) {
    const current = readMockCourses();
    const index = current.findIndex((item) => item.id === id);
    if (index < 0) throw new Error("Курс не найден");
    const updated = { ...current[index], ...input };
    current[index] = updated;
    writeMockCourses(current);
    return updated;
  }
  return request<Course>(`/api/courses/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function classifyCourse(
  title: string,
  description: string,
): Promise<{ category_id: number; category: string; confidence?: number }> {
  if (USE_MOCK) {
    const text = `${title} ${description}`.toLocaleLowerCase("ru");
    const category = text.match(/дизайн|figma|ux|ui|график/)
      ? categories[1]
      : text.match(/аналит|данн|sql|python|статист/)
        ? categories[2]
        : text.match(/маркет|seo|реклам|продвиж/)
          ? categories[3]
          : text.match(/управлен|проект|команд|scrum/)
            ? categories[4]
            : categories[0];
    return {
      category_id: category.id,
      category: category.name,
      confidence: 0.78,
    };
  }
  return request("/api/ai/classify", {
    method: "POST",
    body: JSON.stringify({ title, description }),
  });
}

export async function semanticSearch(query: string): Promise<Course[]> {
  if (USE_MOCK) {
    const normalized = query.toLocaleLowerCase("ru");
    const terms =
      normalized.includes("сайт") || normalized.includes("веб")
        ? ["веб", "html", "css", "javascript", "react"]
        : normalized.includes("дан") || normalized.includes("аналит")
          ? ["данных", "аналит", "sql", "python"]
          : normalized.split(/\s+/).filter((word) => word.length > 3);
    const ranked = readMockCourses()
      .map((course) => {
        const haystack =
          `${course.title} ${course.description}`.toLocaleLowerCase("ru");
        return {
          course,
          score: terms.reduce(
            (sum, term) => sum + (haystack.includes(term) ? 1 : 0),
            0,
          ),
        };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);
    return ranked.map((item) => item.course).slice(0, 8);
  }
  return request<Course[]>("/api/ai/search", {
    method: "POST",
    body: JSON.stringify({ query }),
  });
}
