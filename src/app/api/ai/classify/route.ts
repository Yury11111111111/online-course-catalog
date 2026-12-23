import { checkLimit, classify } from "@/server/ai";
import { body, courseText, respond } from "@/server/http";

export function POST(request: Request) {
  return respond(async () => {
    checkLimit();
    const { title, description } = courseText(await body(request));
    return classify(title + " " + description);
  });
}
