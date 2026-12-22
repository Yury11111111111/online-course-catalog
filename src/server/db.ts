import type { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { categories, mockCourses } from "@/lib/mock-data";
import type { Course, Category, CourseInput, CourseFilters } from "@/types/course";

let connection: DatabaseSync | undefined;
const fields = "title, description, category_id, level, duration, provider, url, price";
function values(course: CourseInput) {
  return [course.title, course.description, course.category_id, course.level,
    course.duration, course.provider, course.url ?? null, course.price ?? null];
}

function database() {
  if (connection) return connection;
  const path = process.env.CATALOG_DB || "data/catalog.sqlite";
  mkdirSync(dirname(path), { recursive: true });
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  const db = new DatabaseSync(path);
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA foreign_keys = ON;
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, slug TEXT UNIQUE NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL, description TEXT NOT NULL,
        category_id INTEGER NOT NULL REFERENCES categories(id),
        level TEXT NOT NULL CHECK(level IN ('Начальный','Средний','Продвинутый')),
        duration TEXT NOT NULL, provider TEXT NOT NULL,
        url TEXT, price REAL CHECK(price >= 0)
      ) STRICT;
      CREATE INDEX IF NOT EXISTS courses_filter ON courses(category_id, level);
    `);
    if (!db.prepare("SELECT 1 FROM categories LIMIT 1").get()) {
      const insert = db.prepare("INSERT INTO categories VALUES (?, ?, ?)");
      for (const c of categories) insert.run(c.id, c.name, c.slug);
      const seed = db.prepare(`INSERT INTO courses (id, ${fields}) VALUES (?,?,?,?,?,?,?,?,?)`);
      for (const c of mockCourses) seed.run(c.id, ...values(c));
    }
    db.exec("COMMIT");
    connection = db;
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

export function listCategories() {
  return database().prepare("SELECT * FROM categories ORDER BY id").all().map(row => ({ ...row })) as unknown as Category[];
}

export function listCourses(filters: CourseFilters = {}) {
  const conditions: string[] = [];
  const args: (string | number)[] = [];
  if (filters.categoryId) {
    conditions.push("category_id = ?");
    args.push(filters.categoryId);
  }
  if (filters.level) {
    conditions.push("level = ?");
    args.push(filters.level);
  }
  const where = conditions.length ? " WHERE " + conditions.join(" AND ") : "";
  const rows = database().prepare("SELECT * FROM courses" + where + " ORDER BY id DESC")
    .all(...args).map(row => ({ ...row })) as unknown as Course[];
  // SQLite lower() без ICU не поддерживает кириллицу.
  const q = filters.q?.toLowerCase();
  return q ? rows.filter(c => [c.title,c.description,c.provider].some(s => s.toLowerCase().includes(q))) : rows;
}

export function findCourse(id: number) {
  return database().prepare("SELECT * FROM courses WHERE id = ?").get(id) as unknown as Course | undefined;
}

export function saveCourse(input: CourseInput, id?: number) {
  const args = values(input);
  const db = database();
  if (id === undefined) {
    return db.prepare(`INSERT INTO courses (${fields}) VALUES (?,?,?,?,?,?,?,?) RETURNING *`).get(...args);
  }
  return db.prepare(`UPDATE courses SET (${fields}) = (?,?,?,?,?,?,?,?) WHERE id = ? RETURNING *`)
    .get(...args, id);
}
