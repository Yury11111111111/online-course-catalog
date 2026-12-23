import { pipeline } from "@huggingface/transformers";

// Модель для многоязычного семантического поиска.
const MODEL_ID = "Xenova/multilingual-e5-small";

// Экземпляр модели создаётся только один раз.
type FeatureExtractor = Awaited<
  ReturnType<typeof pipeline<"feature-extraction">>
>;

let extractorPromise: Promise<FeatureExtractor> | undefined;


async function getExtractor() {
  if (!extractorPromise) {
    const startedAt = Date.now();

    console.info("[AI] Загрузка модели:", MODEL_ID);

    extractorPromise = pipeline("feature-extraction", MODEL_ID, {
      dtype: "q8",
    })
      .then((extractor) => {
        console.info("[AI] Модель загружена", {
          model: MODEL_ID,
          durationMs: Date.now() - startedAt,
        });

        return extractor;
      })
      .catch((error) => {
        extractorPromise = undefined;

        console.error("[AI] Ошибка загрузки модели:", error);

        throw error;
      });
  }

  return extractorPromise;
}

// Преобразование одного или нескольких текстов в embeddings.
export async function createEmbeddings(
  texts: string[],
): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  const startedAt = Date.now();

  const extractor = await getExtractor();

  const result = await extractor(texts, {
    pooling: "mean",
    normalize: true,
  });

  const vectors = result.tolist() as number[][];

  console.info("[AI] Созданы embeddings:", {
    inputCount: texts.length,
    durationMs: Date.now() - startedAt,
    dimensions: vectors[0]?.length ?? 0,
  });

  return vectors;
}