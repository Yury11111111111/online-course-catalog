
import { randomUUID } from "node:crypto";
import { listCategories, listCourses } from "./db";
import { ApiError } from "./http";
import { createEmbeddings } from "./embeddings";

// Данные, которые сохраняются между запросами.
const state = globalThis as typeof globalThis & {
  aiRequests?: number[];
  gigaToken?: {
    value: string;
    expiresAt: number;
  };
  gigaTokenRequest?: Promise<string>;
  courseVectors?: {
    signature: string;
    vectors: Promise<number[][]>;
  };
};

// --------------------------------------------------
// 1. Ограничение количества запросов
// --------------------------------------------------

export function checkLimit() {
  const now = Date.now();

  // Оставляем запросы, сделанные за последнюю минуту.
  const requests = (state.aiRequests ?? []).filter(
    (time) => now - time < 60000,
  );

  if (requests.length >= 30) {
    throw new ApiError(
      429,
      "RATE_LIMIT",
      "Слишком много запросов к ИИ. Повторите через минуту.",
    );
  }

  state.aiRequests = [...requests, now];
}

// --------------------------------------------------
// 2. Авторизация GigaChat
// --------------------------------------------------

async function requestAccessToken(): Promise<string> {
  const authKey = process.env.GIGACHAT_AUTH_KEY;

  if (!authKey) {
    throw new ApiError(
      503,
      "MODEL_UNAVAILABLE",
      "Не задан ключ авторизации GigaChat.",
    );
  }

  const signal = AbortSignal.timeout(6000);

  try {
    const response = await fetch(
      "https://ngw.devices.sberbank.ru:9443/api/v2/oauth",
      {
        method: "POST",
        cache: "no-store",
        signal,
        headers: {
          Authorization: `Basic ${authKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          RqUID: randomUUID(),
        },
        body: new URLSearchParams({
          scope: process.env.GIGACHAT_SCOPE || "GIGACHAT_API_PERS",
        }),
      },
    );

    const responseText = await response.text();

    if (!response.ok) {
      console.error("GigaChat OAuth error:", {
        status: response.status,
        body: responseText.slice(0, 500),
      });

      if (response.status === 429) {
        throw new ApiError(
          429,
          "RATE_LIMIT",
          "Слишком много запросов авторизации GigaChat.",
        );
      }

      throw new ApiError(
        503,
        "MODEL_UNAVAILABLE",
        "GigaChat отклонил запрос авторизации.",
      );
    }

    let data: {
      access_token?: unknown;
      expires_at?: unknown;
    };

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new ApiError(
        502,
        "MODEL_RESPONSE",
        "GigaChat вернул некорректный ответ авторизации.",
      );
    }

    if (
      typeof data.access_token !== "string" ||
      typeof data.expires_at !== "number"
    ) {
      throw new ApiError(
        502,
        "MODEL_RESPONSE",
        "GigaChat вернул некорректный токен.",
      );
    }

    state.gigaToken = {
      value: data.access_token,
      expiresAt: data.expires_at,
    };

    return data.access_token;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === "TimeoutError") {
      throw new ApiError(
        504,
        "MODEL_TIMEOUT",
        "Не удалось получить токен GigaChat вовремя.",
      );
    }

    console.error("GigaChat OAuth connection error:", error);

    throw new ApiError(
      503,
      "MODEL_UNAVAILABLE",
      "Не удалось подключиться к сервису авторизации GigaChat.",
    );
  }
}

async function getAccessToken(): Promise<string> {
  const now = Date.now();
  const cached = state.gigaToken;

  // Используем сохранённый токен, если он ещё действителен.
  if (cached && cached.expiresAt > now + 60000) {
    return cached.value;
  }

  // Если получение токена уже запущено, ждём тот же запрос.
  if (state.gigaTokenRequest) {
    return state.gigaTokenRequest;
  }

  const request = requestAccessToken();

  state.gigaTokenRequest = request;

  try {
    return await request;
  } finally {
    if (state.gigaTokenRequest === request) {
      state.gigaTokenRequest = undefined;
    }
  }
}

// --------------------------------------------------
// 3. Запрос к генеративной модели GigaChat
// --------------------------------------------------

async function generateText(prompt: string): Promise<string> {
  const token = await getAccessToken();
  const signal = AbortSignal.timeout(12000);

  try {
    const response = await fetch(
      "https://api.giga.chat/v1/chat/completions",
      {
        method: "POST",
        cache: "no-store",
        signal,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          model: process.env.GIGACHAT_CHAT_MODEL || "GigaChat-3-Ultra",
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
          temperature: 0.1,
          max_tokens: 150,
          stream: false,
        }),
      },
    );

    const responseText = await response.text();

    if (!response.ok) {
      console.error("GigaChat completion error:", {
        status: response.status,
        body: responseText.slice(0, 500),
      });

      if (response.status === 429) {
        throw new ApiError(
          429,
          "RATE_LIMIT",
          "Превышено ограничение запросов GigaChat. Попробуйте позже.",
        );
      }

      throw new ApiError(
        503,
        "MODEL_UNAVAILABLE",
        "GigaChat временно недоступен.",
      );
    }

    let data: {
      choices?: Array<{
        message?: {
          content?: unknown;
        };
      }>;
    };

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new ApiError(
        502,
        "MODEL_RESPONSE",
        "Не удалось прочитать ответ GigaChat.",
      );
    }

    const content = data.choices?.[0]?.message?.content;

    if (typeof content !== "string" || !content.trim()) {
      throw new ApiError(
        502,
        "MODEL_RESPONSE",
        "GigaChat вернул пустой или некорректный ответ.",
      );
    }

    return content.trim();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === "TimeoutError") {
      throw new ApiError(
        504,
        "MODEL_TIMEOUT",
        "GigaChat не ответил за отведённое время.",
      );
    }

    console.error("GigaChat completion connection error:", error);

    throw new ApiError(
      503,
      "MODEL_UNAVAILABLE",
      "Не удалось подключиться к GigaChat.",
    );
  }
}

// --------------------------------------------------
// 4. Подготовка векторов курсов
// --------------------------------------------------

async function getCourseVectors(
  courses: ReturnType<typeof listCourses>,
): Promise<number[][]> {
  const signature = JSON.stringify(
    courses.map((course) => [
      course.id,
      course.title,
      course.description,
    ]),
  );

  // Если список курсов не изменился, используем готовые векторы.
  if (state.courseVectors?.signature === signature) {
    return state.courseVectors.vectors;
  }

  const vectorsPromise = createEmbeddings(
    courses.map(
      (course) =>
        `passage: ${course.title}. Категория: ${course.category?.name ?? ""}. ${course.description}`,
    ),
  );

  state.courseVectors = {
    signature,
    vectors: vectorsPromise,
  };

  try {
    return await vectorsPromise;
  } catch (error) {
    // Не сохраняем неудачный результат в кэше.
    if (state.courseVectors?.vectors === vectorsPromise) {
      state.courseVectors = undefined;
    }

    throw error;
  }
}

// --------------------------------------------------
// 5. Семантический поиск на multilingual-e5-small
// --------------------------------------------------

export async function rank(query: string) {
  const startedAt = Date.now();

  const normalizedQuery = query.trim();

  if (!normalizedQuery || normalizedQuery.length > 500) {
    throw new ApiError(
      400,
      "INVALID_INPUT",
      "Запрос должен содержать от 1 до 500 символов.",
    );
  }

  const courses = listCourses();

  if (!courses.length) {
    return [];
  }

  console.info("[AI Search] Начало поиска:", {
    queryLength: normalizedQuery.length,
    coursesCount: courses.length,
  });

  try {
    const [queryVectors, courseVectors] = await Promise.all([
      createEmbeddings([`query: ${normalizedQuery}`]),
      getCourseVectors(courses),
    ]);

    const queryVector = queryVectors[0];

    const ranked = courses
      .map((course, index) => {
        const courseVector = courseVectors[index];

        const score = courseVector.reduce(
          (sum, value, position) =>
            sum + value * queryVector[position],
          0,
        );

        return {
          course,
          score,
        };
      })
      .sort((a, b) => b.score - a.score);

    console.info("[AI Search] Результаты поиска:", {
      durationMs: Date.now() - startedAt,
      resultsCount: Math.min(ranked.length, 8),
      topResults: ranked.slice(0, 8).map((item) => ({
        id: item.course.id,
        title: item.course.title,
        score: Number(item.score.toFixed(4)),
      })),
    });

    return ranked;
  } catch (error) {
    console.error("[AI Search] Ошибка поиска:", {
      durationMs: Date.now() - startedAt,
      error,
    });

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      503,
      "MODEL_UNAVAILABLE",
      "Модель семантического поиска временно недоступна.",
    );
  }
}

// --------------------------------------------------
// 6. Автоматическая классификация
// --------------------------------------------------

export async function classify(text: string) {
  const normalizedText = text.trim();

  if (!normalizedText || normalizedText.length > 5000) {
    throw new ApiError(
      400,
      "INVALID_INPUT",
      "Описание курса должно содержать от 1 до 5000 символов.",
    );
  }

  const categories = listCategories();

  if (!categories.length) {
    throw new ApiError(
      503,
      "MODEL_UNAVAILABLE",
      "Список категорий недоступен.",
    );
  }

  const categoryList = categories.map((category) => ({
    id: category.id,
    name: category.name,
  }));

  const prompt = `
Ты — система автоматической классификации онлайн-курсов.

Определи наиболее подходящую категорию для курса.
Используй только одну категорию из предложенного списка.

Доступные категории:
${JSON.stringify(categoryList)}

Описание курса:
${normalizedText}

Верни только JSON следующего формата:
{"category_id": 1}

В поле category_id укажи ID выбранной категории.
Не добавляй пояснений и дополнительного текста.
`;

  const answer = await generateText(prompt);

  // Извлекаем JSON, даже если модель добавила Markdown.
  const jsonMatch = answer.match(/\{[\s\S]*\}/);

  if (!jsonMatch) {
    throw new ApiError(
      502,
      "MODEL_RESPONSE",
      "Не удалось распознать ответ классификатора.",
    );
  }

  let result: {
    category_id?: unknown;
  };

  try {
    result = JSON.parse(jsonMatch[0]);
  } catch {
    throw new ApiError(
      502,
      "MODEL_RESPONSE",
      "GigaChat вернул некорректный JSON.",
    );
  }

  const categoryId = Number(result.category_id);

  const category = categories.find(
    (item) => item.id === categoryId,
  );

  if (!category) {
    throw new ApiError(
      502,
      "MODEL_RESPONSE",
      "GigaChat выбрал неизвестную категорию.",
    );
  }

  return {
    category_id: category.id,
    category: category.name,
  };
}
