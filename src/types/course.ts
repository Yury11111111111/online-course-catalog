export type CourseLevel = "Начальный" | "Средний" | "Продвинутый";

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  category_id: number;
  category?: Category;
  level: CourseLevel;
  duration: string;
  provider: string;
  url?: string | null;
  price?: number | null;
}

export interface CourseFilters {
  q?: string;
  categoryId?: number;
  level?: CourseLevel | "";
}

export interface CourseInput {
  title: string;
  description: string;
  category_id: number;
  level: CourseLevel;
  duration: string;
  provider: string;
  url?: string | null;
  price?: number | null;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}
