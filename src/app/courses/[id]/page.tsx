"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getCourse } from "@/lib/api";
import type { Course } from "@/types/course";

export default function CoursePage() {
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
          <strong>Загружаем информацию о курсе</strong>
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

  const categoryName =
    course.category?.name ??
    (
      {
        1: "Программирование",
        2: "Дизайн",
        3: "Аналитика",
        4: "Маркетинг",
        5: "Управление",
      } as Record<number, string>
    )[course.category_id] ??
    "Без категории";
  return (
    <section className="inner-page container">
      <div className="breadcrumbs">
        <Link href="/">Каталог</Link>
        <span>/</span>
        <span>{course.title}</span>
      </div>
      <div className="detail-layout">
        <div className="detail-main">
          <span className="category-tag">{categoryName}</span>
          <h1>{course.title}</h1>
          <div className="detail-divider" />
          <h2>Описание курса</h2>
          <p className="detail-description">{course.description}</p>
          <div className="detail-actions">
            <Link
              className="button button-dark"
              href={`/courses/${course.id}/edit`}
            >
              Редактировать
            </Link>
            <Link className="button button-soft" href="/">
              Вернуться в каталог
            </Link>
            {course.url && (
              <a
                className="button button-soft"
                href={course.url}
                target="_blank"
                rel="noreferrer"
              >
                Перейти к курсу
              </a>
            )}
          </div>
        </div>
        <aside className="detail-aside">
          <div className="info-card">
            <div>
              <span>Категория</span>
              <strong>{categoryName}</strong>
            </div>
            <div>
              <span>Уровень</span>
              <strong>{course.level}</strong>
            </div>
            <div>
              <span>Продолжительность</span>
              <strong>{course.duration}</strong>
            </div>
            <div>
              <span>Платформа</span>
              <strong>{course.provider}</strong>
            </div>
            <div>
              <span>Стоимость</span>
              <strong>
                {course.price == null || course.price === 0
                  ? "Бесплатно"
                  : `${course.price.toLocaleString("ru-RU")} ₽`}
              </strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
