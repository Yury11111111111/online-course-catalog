import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

async function start(t, db, url = "") {
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "0"], {
    env: { ...process.env, CATALOG_DB: db, EMBEDDING_URL: url, EMBEDDING_API_KEY: "", NEXT_TELEMETRY_DISABLED: "1" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  async function stop() {
    if (child.exitCode !== null || child.signalCode !== null) return;
    const exited = once(child, "exit");
    child.kill();
    await exited;
  }
  t.after(stop);
  let log = "";
  for await (const chunk of child.stdout.iterator({ destroyOnReturn: false })) {
    log += chunk;
    if (log.includes("Ready in")) break;
  }
  child.stdout.resume();
  const base = log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(base, log);
  async function request(path, data, status = 200, method = "POST") {
    const response = await fetch(base + "/api/" + path, data === undefined ? {} : {
      method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
    });
    const result = await response.json();
    assert.equal(response.status, status, JSON.stringify(result).slice(0, 250));
    if (status >= 400) assert.ok(result.error.code && result.error.message);
    return result;
  }
  return { request, stop, base };
}

test("Каталог, валидация, локальная модель и повторный запуск", async t => {
  const dir = mkdtempSync(join(tmpdir(), "course-atlas-"));
  const db = join(dir, "test.sqlite");
  const { request, stop } = await start(t, db);
  assert.equal((await request("categories")).length, 5);
  assert.equal((await request("courses")).length, 50);
  const input = {
    title: "Тестовый курс Ёж", description: "Практика", category_id: 2,
    level: "Средний", duration: "2 дня", provider: "Школа", price: 0,
  };
  const course = await request("courses", input, 201);
  assert.equal(course.id, 51);
  assert.deepEqual(await request("courses?q=ёж&category_id=2&level=Средний"), [course]);
  assert.deepEqual(await request("courses?q=ёж&category_id=1"), []);
  await request("courses/999", undefined, 404);
  await request("courses/0", undefined, 400);
  await request("courses?level=abc", undefined, 400);
  for (const bad of [{ price: -1 }, { category_id: 99 }, { url: "javascript:alert(1)" }, { title: " " }])
    await request("courses", { ...input, ...bad }, 400);
  await request("courses/999", input, 404, "PUT");
  const edited = await request("courses/51", { ...input, title: "Новый заголовок" }, 200, "PUT");
  await request("ai/search", { query: "x".repeat(501) }, 400);
  for (const [query, category] of [
    ["Хочу научиться создавать сайты", 1], ["Хочу анализировать данные", 3],
    ["Хочу проектировать интерфейсы", 2], ["Реклама и продвижение", 4], ["Управление командой", 5],
  ]) {
    const results = await request("ai/search", { query });
    assert.equal(results[0]?.category_id, category, query + " " + results[0]?.title);
    const prediction = await request("ai/classify", { title: query, description: "Практика" });
    assert.equal(prediction.category_id, category, query);
  }
  for (let i = 0; i < 19; i++) await request("ai/search", { query: "HTML" });
  await request("ai/search", { query: "HTML" }, 429);
  await stop();
  const restarted = await start(t, db);
  assert.equal((await restarted.request("courses")).length, 51);
  assert.deepEqual(await restarted.request("courses/51"), edited);
  assert.match(await (await fetch(restarted.base)).text(), /Новый заголовок/);
  await restarted.stop();
  rmSync(dir, { recursive: true });
});

test("Векторы, ошибки провайдера и доступность каталога", async t => {
  const model = createServer(async (req, res) => {
    let json = "";
    for await (const chunk of req) json += chunk;
    const { input } = JSON.parse(json);
    if (input[0] === "timeout") return;
    if (input[0] === "offline") res.writeHead(503);
    if (input[0] === "invalid") return res.end("{}");
    const data = input.map((text, index) => ({
      index, embedding: index === 0 || text.startsWith("Веб-разработка с нуля") ? [1,0] : [0,1],
    }));
    res.end(JSON.stringify({ data: data.reverse() }));
  });
  model.listen(0, "127.0.0.1");
  await once(model, "listening");
  t.after(() => { model.close(); model.closeAllConnections(); });
  const { request } = await start(t, ":memory:", "http://127.0.0.1:" + model.address().port);
  assert.equal((await request("ai/search", { query: "test" }))[0].id, 1);
  for (const [query, status] of [["invalid",502],["offline",503],["timeout",504]])
    await request("ai/search", { query }, status);
  assert.equal((await request("courses")).length, 50);
});
