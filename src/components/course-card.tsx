import Link from "next/link";
import type { Course } from "@/types/course";

export function CourseCard({ course }: { course: Course }) {
  const categoryName =
    course.category?.name ??
    {
      1: "Программирование",
      2: "Дизайн",
      3: "Аналитика",
      4: "Маркетинг",
      5: "Управление",
    }[course.category_id] ??
    "Без категории";
  return (
    <article className="course-card">
      <div className="course-card-body">
        <div className="card-meta">
          <span className="category-tag">{categoryName}</span>
          <span>{course.level}</span>
        </div>
        <h3>
          <Link href={`/courses/${course.id}`}>{course.title}</Link>
        </h3>
        <p>{course.description}</p>
        <div className="card-footer">
          <span>
            {course.provider}
            {course.duration ? ` · ${course.duration}` : ""}
          </span>
          <Link className="text-link" href={`/courses/${course.id}`}>
            Подробнее
          </Link>
        </div>
      </div>
    </article>
  );
}
