import { listCategories, listCourses } from "./db";
import { ApiError } from "./http";

// Общий бюджет на один процесс демонстрационного сервера.
const state = globalThis as typeof globalThis & { aiRequests?: number[] };
export function checkLimit() {
  const now = Date.now();
  const recent = (state.aiRequests ?? []).filter(time => time > now - 60000);
  if (recent.length >= 30)
    throw new ApiError(429, "RATE_LIMIT", "Слишком много запросов к ИИ. Повторите через минуту.");
  state.aiRequests = [...recent, now];
}

const topics = [
  /^(сайт|веб|html|css|верстк|фронтенд|frontend|javascript|react|web)/,
  /^(данн|аналит|анализ|статист|таблиц|excel|pandas|sql)/,
  /^(дизайн|интерфейс|макет|прототип|figma|ux|ui)/,
  /^(реклам|маркетинг|продвиж|smm|seo|привлеч)/,
  /^(управл|руковод|команд|менедж|scrum|agile)/,
];
const stop = /^(хочу|курс|науч|изучи|созда|осво|основ|для$|как$|или$|это$|что$|нул[яь]|мне$)/;

// Локальное представление текста: TF-IDF с дополнительными тематическими признаками.
function localVectors(texts: string[]) {
  const vocabulary = new Map<string, number>();
  const frequencies: number[] = [];
  const documents = texts.map(text => {
    const counts = new Map<number, number>();
    function add(term: string) {
      if (!vocabulary.has(term)) vocabulary.set(term, vocabulary.size);
      const index = vocabulary.get(term)!;
      if (!counts.has(index)) frequencies[index] = (frequencies[index] ?? 0) + 1;
      counts.set(index, (counts.get(index) ?? 0) + 1);
    }
    for (const word of text.toLowerCase().replaceAll("ё", "е").match(/[a-zа-я0-9]+/g) ?? []) {
      if (stop.test(word) || (word.length < 3 && !["ui","ux","bi","pr"].includes(word))) continue;
      add(word.slice(0, 6));
      const topic = topics.findIndex(pattern => pattern.test(word));
      if (topic >= 0) add("#" + topic);
    }
    return counts;
  });
  return documents.map(counts => {
    const vector = Array<number>(vocabulary.size).fill(0);
    for (const [index, count] of counts)
      vector[index] = (1 + Math.log(count)) * (1 + Math.log(texts.length / frequencies[index]));
    return vector;
  });
}

function badResponse(): never {
  throw new ApiError(502, "MODEL_RESPONSE", "Модель вернула некорректный ответ");
}

async function embeddings(url: string, input: string[]): Promise<number[][]> {
  const signal = AbortSignal.timeout(12000);
  const key = process.env.EMBEDDING_API_KEY;
  try {
    const response = await fetch(url, {
      method: "POST", cache: "no-store", signal, redirect: "error",
      headers: { "Content-Type": "application/json", ...(key && { Authorization: "Bearer " + key }) },
      body: JSON.stringify({ model: process.env.EMBEDDING_MODEL, input }),
    });
    if (!response.ok) throw new Error();
    const result = await response.json();
    if (!Array.isArray(result?.data) || result.data.length !== input.length) badResponse();
    const rows = result.data.sort((a: {index:number}, b: {index:number}) => a?.index - b?.index);
    const dimension = rows[0]?.embedding?.length;
    return rows.map((row: {index:number; embedding:number[]}, i: number) => {
      const v = row?.embedding;
      if (row?.index !== i || !Array.isArray(v) || !dimension || v.length !== dimension ||
          !v.every(Number.isFinite) || !v.some(Boolean)) badResponse();
      return v;
    });
  } catch (error) {
    if (signal.aborted) throw new ApiError(504, "MODEL_TIMEOUT", "Модель не ответила за 12 секунд");
    if (error instanceof ApiError) throw error;
    if (error instanceof SyntaxError) badResponse();
    throw new ApiError(503, "MODEL_UNAVAILABLE", "Модель недоступна. Попробуйте позже.");
  }
}

function normalize(v: number[]) {
  const norm = Math.sqrt(v.reduce((sum, x) => sum + x*x, 0));
  if (!Number.isFinite(norm)) badResponse();
  return norm ? v.map(x => x / norm) : v;
}

export async function rank(query: string) {
  const courses = listCourses();
  const texts = [query, ...courses.map(c => c.title + " " + c.description)];
  const url = process.env.EMBEDDING_URL;
  const vectors = url ? await embeddings(url, texts) : localVectors(texts);
  const [target, ...items] = vectors.map(normalize);
  return courses.map((course, i) => ({
    course,
    score: items[i].reduce((sum, x, j) => sum + x * target[j], 0),
  })).filter(item => item.score > 0).sort((a,b) => b.score - a.score);
}

// Взвешенное голосование пяти ближайших курсов.
export async function classify(text: string) {
  const neighbors = (await rank(text)).slice(0, 5);
  const votes = new Map<number, number>();
  for (const { course, score } of neighbors) {
    const id = course.category_id;
    votes.set(id, (votes.get(id) ?? 0) + score ** 2);
  }
  const winner = [...votes].sort((a,b) => b[1] - a[1])[0];
  const category = listCategories().find(c => c.id === winner?.[0]);
  if (!category) throw new ApiError(422, "NO_MATCH", "Уточните описание или выберите категорию вручную");
  return { category_id: category.id, category: category.name };
}
