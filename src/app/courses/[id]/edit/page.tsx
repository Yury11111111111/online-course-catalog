"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CourseForm } from "@/components/course-form";
import { getCourse } from "@/lib/api";
import type { Course } from "@/types/course";

export default function EditCoursePage() {
  const params = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCourse(Number(params.id))
      .then(setCourse)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Не удалось загрузить курс."),
      )
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading)
    return (
      <section className="inner-page container">
        <div className="state-panel">
          <div className="loader" />
          <strong>Загружаем данные курса</strong>
        </div>
      </section>
    );
  if (!course)
    return (
      <section className="inner-page container">
        <div className="state-panel">
          <strong>Не удалось открыть курс</strong>
          <p>{error || "Курс не найден."}</p>
          <Link className="button button-soft" href="/">
            Вернуться в каталог
          </Link>
        </div>
      </section>
    );

  return (
    <section className="inner-page container form-page">
      <div className="breadcrumbs">
        <Link href="/">Каталог</Link>
        <span>/</span>
        <Link href={`/courses/${course.id}`}>{course.title}</Link>
        <span>/</span>
        <span>Редактирование</span>
      </div>
      <div className="form-heading">
        <span className="eyebrow">ИЗМЕНЕНИЕ ЗАПИСИ</span>
        <h1>
          Редактировать курс<span className="heading-period">.</span>
        </h1>
        <p>
          Обновите информацию и при необходимости повторно определите категорию.
        </p>
      </div>
      <CourseForm course={course} />
    </section>
  );
}
