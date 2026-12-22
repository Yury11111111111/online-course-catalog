import { listCourses, saveCourse } from "@/server/db";
import { body, courseInput, field, level, positiveId, respond } from "@/server/http";

export function GET(request: Request) {
  return respond(() => {
    const params = new URL(request.url).searchParams;
    const q = params.get("q");
    return listCourses({
      q: q?.trim() ? field(q, "Поиск", 500) : undefined,
      categoryId: params.has("category_id") ? positiveId(params.get("category_id")!) : undefined,
      level: params.has("level") ? level(params.get("level")) : undefined,
    });
  });
}

export function POST(request: Request) {
  return respond(async () => saveCourse(courseInput(await body(request))), 201);
}
