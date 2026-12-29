import { readFile } from "node:fs/promises";
import path from "node:path";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../app.ts";

const OPENAPI_FILE = path.resolve(
  import.meta.dirname,
  "../../docs/openapi.yaml",
);

describe("GET /docs", () => {
  it("redirects to the page with a trailing slash", async () => {
    const res = await request(app).get("/docs");

    expect(res.status).toBe(301);
    expect(res.headers["location"]).toBe("/docs/");
  });

  it("serves the Swagger UI page without a session", async () => {
    const res = await request(app).get("/docs/");

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/text\/html/);
    expect(res.text).toContain('id="swagger-ui"');
  });

  it("points the page at the OpenAPI description", async () => {
    const res = await request(app).get("/docs/swagger-ui-init.js");

    expect(res.status).toBe(200);
    expect(res.text).toContain('"/docs/openapi.yaml"');
  });
});

describe("GET /docs/openapi.yaml", () => {
  it("serves the OpenAPI description from the repository", async () => {
    const res = await request(app).get("/docs/openapi.yaml");

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/^application\/yaml/);
    expect(res.text).toBe(await readFile(OPENAPI_FILE, "utf8"));
  });
});

describe("Swagger UI assets", () => {
  it("serves the assets the page uses", async () => {
    const res = await request(app).get("/docs/swagger-ui.css");

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/text\/css/);
  });
});

describe("unknown paths under /docs", () => {
  it.each([
    ["GET", "/docs/does-not-exist"],
    ["GET", "/docs/package.json"],
    ["GET", "/docs/foo/package.json"],
    ["GET", "/docs/x/y/swagger-ui-init.js"],
    ["POST", "/docs/swagger-ui-init.js"],
    ["POST", "/docs/anything/swagger-ui-init.js"],
    ["POST", "/docs/openapi.yaml"],
  ])("%s %s answers 404 Route not found", async (method, url) => {
    const res = await request(app)[method === "GET" ? "get" : "post"](url);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: "Route not found" });
  });
});
