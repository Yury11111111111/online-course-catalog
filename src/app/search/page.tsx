"use client";

import Link from "next/link";
import { useState } from "react";
import { CourseCard } from "@/components/course-card";
import { semanticSearch } from "@/lib/api";
import type { Course } from "@/types/course";

const examples = [
  "Хочу научиться создавать сайты",
  "Хочу анализировать данные",
  "Хочу проектировать интерфейсы",
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  async function search(value = query) {
    if (!value.trim()) return;
    setQuery(value);
    setLoading(true);
    setError("");
    setSearched(true);
    try {
      setResults(await semanticSearch(value.trim()));
    } catch (e) {
      setResults([]);
      setError(
        e instanceof Error
          ? e.message
          : "Интеллектуальный поиск временно недоступен.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="inner-page container">
      <div className="breadcrumbs">
        <Link href="/">Каталог</Link>
        <span>/</span>
        <span>Семантический поиск</span>
      </div>
      <div className="search-intro">
        <h1>Семантический поиск</h1>
        <p>
          Опишите, чему хотите научиться. Поиск учитывает смысл запроса и
          подбирает курсы, даже если в описании используются другие слова.
        </p>
      </div>
      <form
        className="semantic-box"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <label className="field">
          Ваш запрос
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder="Например: хочу научиться создавать сайты и интерактивные интерфейсы"
          />
        </label>
        <div className="semantic-bottom">
          <span>{query.length}/500 символов</span>
          <button
            className="button button-dark"
            disabled={loading || !query.trim()}
          >
            {loading ? "Выполняется поиск…" : "Найти"}
          </button>
        </div>
      </form>
      {!searched && (
        <div className="examples">
          <span className="examples-label">Примеры запросов</span>
          <div>
            {examples.map((example) => (
              <button key={example} onClick={() => void search(example)}>
                {example}
              </button>
            ))}
          </div>
        </div>
      )}
      {loading && (
        <div className="state-panel" role="status" aria-live="polite">
          <strong>Выполняется поиск...</strong>
        </div>
      )}
      {!loading && error && (
        <div className="notice error-message search-error">
          <strong>Семантический поиск временно недоступен</strong>
          <p>{error}</p>
          <p>
            Вы можете воспользоваться{" "}
            <Link href="/">обычным поиском по каталогу</Link>.
          </p>
        </div>
      )}
      {!loading && searched && !error && (
        <div className="search-results">
          <div className="section-heading">
            <h2>Результаты поиска</h2>
            <span className="result-count">{results.length} найдено</span>
          </div>
          {results.length ? (
            <div className="course-grid">
              {results.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <div className="state-panel">
              <p>
                Подходящих курсов пока нет. Попробуйте сформулировать цель иначе
                или перейти к обычному каталогу.
              </p>
              <Link className="button button-soft" href="/">
                Открыть каталог
              </Link>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
