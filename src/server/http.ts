import type { CourseInput, CourseLevel } from "@/types/course";
import { listCategories } from "./db";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export async function respond(action: () => unknown, status = 200) {
  try {
    const data = await action();
    if (data === undefined) throw new ApiError(404, "COURSE_NOT_FOUND", "Курс не найден");
    return Response.json(data, { status });
  } catch (error) {
    if (error instanceof ApiError) {
      const { code, message } = error;
      return Response.json({ error: { code, message } }, { status: error.status });
    }
    console.error("Ошибка сервера", error);
    return Response.json({ error: { code: "INTERNAL_ERROR", message: "Ошибка сервера" } }, { status: 500 });
  }
}

function invalid(message: string): never {
  throw new ApiError(400, "INVALID_INPUT", message);
}

export async function body(request: Request): Promise<Record<string, unknown>> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    throw new ApiError(415, "CONTENT_TYPE", "Ожидается application/json");
  const reader = request.body?.getReader();
  if (!reader) invalid("Отсутствует тело запроса");
  const decoder = new TextDecoder();
  let text = "", size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 32768) {
      void reader.cancel();
      throw new ApiError(413, "BODY_TOO_LARGE", "Размер запроса превышает 32 КБ");
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    const data = JSON.parse(text + decoder.decode());
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {}
  invalid("Ожидается корректный JSON-объект");
}

export function positiveId(value: string) {
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) invalid("Некорректный идентификатор");
  return Number(value);
}

export function field(value: unknown, name: string, limit: number) {
  if (typeof value !== "string" || !value.trim() || value.includes("\0") || value.length > limit)
    invalid(`Поле «${name}» должно содержать от 1 до ${limit} символов`);
  return value.trim();
}

export function level(value: unknown): CourseLevel {
  if (value === "Начальный" || value === "Средний" || value === "Продвинутый") return value;
  invalid("Неизвестный уровень курса");
}

export function courseText(data: Record<string, unknown>) {
  return {
    title: field(data.title, "Название", 120),
    description: field(data.description, "Описание", 3000),
  };
}

export function courseInput(data: Record<string, unknown>): CourseInput {
  const { category_id, price } = data;
  if (typeof category_id !== "number" || !listCategories().some(c => c.id === category_id))
    invalid("Неизвестная категория");
  if (price != null && (typeof price !== "number" || !Number.isFinite(price) || price < 0))
    invalid("Цена должна быть неотрицательным числом");
  let url;
  if (data.url != null && data.url !== "") {
    url = field(data.url, "Ссылка", 2048);
    if (!URL.canParse(url) || !["http:", "https:"].includes(new URL(url).protocol))
      invalid("Укажите ссылку HTTP или HTTPS");
  }
  return {
    ...courseText(data), category_id, price, url, level: level(data.level),
    duration: field(data.duration, "Продолжительность", 100),
    provider: field(data.provider, "Платформа", 150),
  };
}
