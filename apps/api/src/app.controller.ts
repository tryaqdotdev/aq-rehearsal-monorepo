import { Body, Controller, Get, HttpCode, Post, Query } from "@nestjs/common";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createPool, type Pool } from "mysql2/promise";

let pool: Pool | null = null;
function db(): Pool {
  pool ??= createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: "rehearsal",
    password: "rehearsal",
    database: "rehearsal",
    connectionLimit: 4,
  });
  return pool;
}

/** The repository root: the first folder above this file holding docker-compose.yml. */
function repoRoot(): string {
  let dir = __dirname;
  while (dir !== dirname(dir)) {
    if (existsSync(join(dir, "docker-compose.yml"))) return dir;
    dir = dirname(dir);
  }
  return process.cwd();
}

@Controller()
export class AppController {
  @Get("health")
  health() {
    return { ok: true, service: "api", port: Number(process.env.PORT || 3080) };
  }

  @Get("notes")
  async notes() {
    const [rows] = await db().query("SELECT id, text, created_at FROM notes ORDER BY id");
    return { notes: rows };
  }

  @Post("notes")
  async addNote(@Body() body: { text?: string }) {
    const text = String(body?.text ?? "").slice(0, 500);
    const [res] = await db().query("INSERT INTO notes (text) VALUES (?)", [text]);
    return { id: (res as { insertId: number }).insertId, text };
  }

  /** A third party's webhook: store the body as it came. */
  @Post("webhooks/inbound")
  @HttpCode(200)
  async inbound(@Body() body: unknown) {
    const [res] = await db().query("INSERT INTO webhooks (body) VALUES (?)", [JSON.stringify(body ?? {})]);
    return { stored: (res as { insertId: number }).insertId };
  }

  @Get("webhooks")
  async webhooks(@Query("token") token?: string) {
    const [rows] = token
      ? await db().query("SELECT id, body, received_at FROM webhooks WHERE JSON_UNQUOTE(JSON_EXTRACT(body, '$.token')) = ? ORDER BY id", [token])
      : await db().query("SELECT id, body, received_at FROM webhooks ORDER BY id DESC LIMIT 50");
    return { webhooks: rows };
  }

  /** What aq:update-s3 brought down from the bucket. */
  @Get("s3")
  s3() {
    const dir = join(repoRoot(), ".s3-sync");
    if (!existsSync(dir)) return { synced: [], catalog: null };
    const catalog = existsSync(join(dir, "catalog.json")) ? JSON.parse(readFileSync(join(dir, "catalog.json"), "utf8")) : null;
    return { synced: readdirSync(dir), catalog };
  }
}
