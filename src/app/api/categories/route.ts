import { listCategories } from "@/server/db";
import { respond } from "@/server/http";

export function GET() {
  return respond(listCategories);
}
