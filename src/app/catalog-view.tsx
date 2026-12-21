"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CourseCard } from "@/components/course-card";
import { getCategories, getCourses } from "@/lib/api";
import type { Category, Course, CourseLevel } from "@/types/course";

export function CatalogView({
  initialCourses,
  initialCategories,
  initialError = "",
}: {
  initialCourses: Course[];
  initialCategories: Category[];
  initialError?: string;
}) {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [level, setLevel] = useState<CourseLevel | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  useEffect(() => {
    setLoading(true);
    Promise.all([getCategories(), getCourses()])
      .then(([cats, items]) => {
        setCategories(cats);
        setCourses(items);
        setError("");
      })
      .catch((e) =>
        setError(
          e instanceof Error ? e.message : "Не удалось загрузить каталог.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      courses.filter((course) => {
        const q = query.trim().toLocaleLowerCase("ru");
        const matchText =
          !q ||
          `${course.title} ${course.description} ${course.provider}`
            .toLocaleLowerCase("ru")
            .includes(q);
        return (
          matchText &&
          (!categoryId || course.category_id === Number(categoryId)) &&
          (!level || course.level === level)
        );
      }),
    [courses, query, categoryId, level],
  );

  return (
    <>
      <section className="catalog-section container" id="catalog">
        <header className="catalog-intro">
          <h1>Каталог онлайн-курсов</h1>
          <p>
            Ищите курсы по названию и описанию или отфильтруйте список по
            категории и уровню.
          </p>
        </header>
        <div className="catalog-toolbar">
          <label className="search-field">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию и описанию"
              aria-label="Поиск по названию и описанию"
            />
          </label>
          <select
            aria-label="Фильтр по категории"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Все категории</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Фильтр по уровню"
            value={level}
            onChange={(e) => setLevel(e.target.value as CourseLevel | "")}
          >
            <option value="">Любой уровень</option>
            <option>Начальный</option>
            <option>Средний</option>
            <option>Продвинутый</option>
          </select>
        </div>
        <div className="section-heading">
          <h2>Найденные курсы</h2>
          <span className="result-count">
            {loading ? "Загрузка…" : `${filtered.length} курсов`}
          </span>
        </div>
        {error ? (
          <div className="state-panel">
            <strong>Не удалось загрузить каталог</strong>
            <p>{error}</p>
          </div>
        ) : loading ? (
          <div className="loading-grid">
            {[1, 2, 3].map((n) => (
              <div className="skeleton-card" key={n} />
            ))}
          </div>
        ) : filtered.length ? (
          <div className="course-grid">
            {filtered.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="state-panel">
            <strong>Ничего не найдено</strong>
            <p>Попробуйте изменить запрос или сбросить фильтры.</p>
            <button
              className="button button-soft"
              onClick={() => {
                setQuery("");
                setCategoryId("");
                setLevel("");
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        )}
        <div className="catalog-bottom">
          <Link className="text-link" href="/search">
            Ищете курс по своей цели? Попробуйте семантический поиск
          </Link>
        </div>
      </section>
    </>
  );
}
