import { CatalogView } from "@/app/catalog-view";
import { getCategories, getCourses } from "@/lib/api";
import { listCategories, listCourses } from "@/server/db";

// Каталог рендерится на сервере: пользователь получает HTML со списком курсов сразу.
export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  try {
    const external = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true" || process.env.NEXT_PUBLIC_API_BASE_URL;
    const [courses, categories] = external
      ? await Promise.all([getCourses(), getCategories()])
      : [listCourses(), listCategories()];
    return (
      <CatalogView initialCourses={courses} initialCategories={categories} />
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось загрузить каталог.";
    return (
      <CatalogView
        initialCourses={[]}
        initialCategories={[]}
        initialError={message}
      />
    );
  }
}
