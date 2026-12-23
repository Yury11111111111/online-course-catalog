import { CatalogView } from "@/app/catalog-view";
import { getCategories, getCourses } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  try {
    const [courses, categories] = await Promise.all([
      getCourses(),
      getCategories(),
    ]);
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
