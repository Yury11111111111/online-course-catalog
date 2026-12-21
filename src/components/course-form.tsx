"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { categories } from "@/lib/mock-data";
import { classifyCourse, createCourse, updateCourse } from "@/lib/api";
import type { Course, CourseInput, CourseLevel } from "@/types/course";

export function CourseForm({ course }: { course?: Course }) {
  const router = useRouter();
  const [title, setTitle] = useState(course?.title ?? "");
  const [description, setDescription] = useState(course?.description ?? "");
  const [categoryId, setCategoryId] = useState(
    String(course?.category_id ?? "1"),
  );
  const [level, setLevel] = useState<CourseLevel>(course?.level ?? "Начальный");
  const [duration, setDuration] = useState(course?.duration ?? "");
  const [provider, setProvider] = useState(course?.provider ?? "");
  const [url, setUrl] = useState(course?.url ?? "");
  const [price, setPrice] = useState(
    course?.price == null ? "" : String(course.price),
  );
  const [busy, setBusy] = useState(false);
  const [classifying, setClassifying] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleClassify() {
    if (!title.trim() || !description.trim()) {
      setError("Сначала заполните название и описание курса.");
      return;
    }
    setClassifying(true);
    setError("");
    setNotice("");
    try {
      const result = await classifyCourse(title, description);
      setCategoryId(String(result.category_id));
      setNotice(
        `Предложенная категория: ${result.category}${result.confidence ? ` · уверенность ${Math.round(result.confidence * 100)}%` : ""}. Проверьте её перед сохранением.`,
      );
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Не удалось определить категорию.",
      );
    } finally {
      setClassifying(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const input: CourseInput = {
      title: title.trim(),
      description: description.trim(),
      category_id: Number(categoryId),
      level,
      duration: duration.trim(),
      provider: provider.trim(),
      url: url.trim() || undefined,
      price: price === "" ? null : Number(price),
    };
    try {
      const saved = course
        ? await updateCourse(course.id, input)
        : await createCourse(input);
      router.push(`/courses/${saved.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось сохранить курс.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label className="field field-wide">
          Название курса
          <input
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Например, JavaScript с нуля"
          />
        </label>
        <label className="field field-wide">
          Описание
          <textarea
            required
            maxLength={3000}
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Чему научится пользователь после прохождения курса?"
          />
        </label>
        <div className="field">
          <label htmlFor="course-category">Категория</label>
          <div className="category-control">
            <select
              id="course-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <button
              className="button button-soft"
              type="button"
              disabled={classifying}
              onClick={handleClassify}
            >
              {classifying ? "Определяем…" : "Определить с помощью ИИ"}
            </button>
          </div>
        </div>
        <label className="field">
          Уровень
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as CourseLevel)}
          >
            <option>Начальный</option>
            <option>Средний</option>
            <option>Продвинутый</option>
          </select>
        </label>
        <label className="field">
          Продолжительность
          <input
            required
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Например, 6 недель"
          />
        </label>
        <label className="field">
          Платформа / автор
          <input
            required
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            placeholder="Название платформы"
          />
        </label>
        <label className="field">
          Стоимость, ₽
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0 — бесплатно"
          />
        </label>
        <label className="field">
          Ссылка на курс
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
          />
        </label>
      </div>
      {notice && <p className="notice success-message">{notice}</p>}
      {error && <p className="notice error-message">{error}</p>}
      <div className="form-actions">
        <button className="button button-dark" disabled={busy}>
          {busy
            ? "Сохраняем…"
            : course
              ? "Сохранить изменения"
              : "Добавить курс"}
        </button>
        <button
          className="button button-soft"
          type="button"
          onClick={() => router.back()}
        >
          Отмена
        </button>
      </div>
    </form>
  );
}
