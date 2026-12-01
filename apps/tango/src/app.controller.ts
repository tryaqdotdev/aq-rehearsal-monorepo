import { Body, Controller, Get, Header, HttpCode, HttpException, Post, Query } from "@nestjs/common";

/** The api service on the same machine (tango calls it, like a gateway calls its backend). */
const API = (process.env.API_URL || "http://127.0.0.1:3080").replace(/\/+$/, "");

async function api(method: "GET" | "POST", path: string, body?: unknown) {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      headers: body !== undefined ? { "content-type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20_000),
    });
  } catch (e) {
    throw new HttpException({ error: "api_unreachable", message: `tango could not reach the api at ${API}: ${(e as Error).message}` }, 502);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new HttpException(data, res.status);
  return data;
}

function service(): string {
  return process.env.AQ_SERVICE_NAME || "tango";
}

@Controller()
export class AppController {
  @Get()
  @Header("content-type", "text/html; charset=utf-8")
  home() {
    return `<!doctype html><title>${service()}</title><h1>${service()} is up</h1><p>Rehearsal monorepo (AQ journey check).</p>`;
  }

  @Get("health")
  health() {
    return { ok: true, service: service(), port: Number(process.env.PORT || 3000) };
  }

  @Get("api/notes")
  notes() {
    return api("GET", "/notes");
  }

  @Post("api/notes")
  addNote(@Body() body: unknown) {
    return api("POST", "/notes", body ?? {});
  }

  @Post("api/webhooks/inbound")
  @HttpCode(200)
  inbound(@Body() body: unknown) {
    return api("POST", "/webhooks/inbound", body ?? {});
  }

  @Get("api/webhooks")
  webhooks(@Query("token") token?: string) {
    return api("GET", `/webhooks${token ? `?token=${encodeURIComponent(token)}` : ""}`);
  }

  @Get("api/s3")
  s3() {
    return api("GET", "/s3");
  }
}
