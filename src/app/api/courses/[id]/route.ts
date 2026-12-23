import { findCourse, saveCourse } from "@/server/db";
import { body, courseInput, positiveId, respond } from "@/server/http";

type Context = { params: Promise<{ id: string }> };

export function GET(_: Request, { params }: Context) {
  return respond(async () => findCourse(positiveId((await params).id)));
}

export function PUT(request: Request, { params }: Context) {
  return respond(async () => {
    const id = positiveId((await params).id);
    return saveCourse(courseInput(await body(request)), id);
  });
}
