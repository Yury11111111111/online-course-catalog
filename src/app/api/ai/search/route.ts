import { checkLimit, rank } from "@/server/ai";
import { body, field, respond } from "@/server/http";

export const runtime = "nodejs";

export function POST(request: Request) {
  return respond(async () => {
    checkLimit();

    const query = field((await body(request)).query, "Запрос", 500);

    return (await rank(query)).slice(0, 8).map((item) => item.course);
  });
}