import path from "node:path";
import { Router } from "express";
import swaggerUi from "swagger-ui-express";

const OPENAPI_FILE = path.resolve(
  import.meta.dirname,
  "../../docs/openapi.yaml",
);

export const docsRouter = Router();

docsRouter.get("/openapi.yaml", (_req, res) => {
  res.type("application/yaml");
  res.sendFile(OPENAPI_FILE);
});

// The Swagger UI page links its assets with relative URLs, so they resolve
// only under "/docs/".
docsRouter.get("/", (req, res, next) => {
  if (!req.originalUrl.split("?")[0]?.endsWith("/")) {
    res.redirect(301, `${req.baseUrl}/`);
    return;
  }
  next();
});

// swagger-ui-express matches its own files by path suffix and for any
// method, so only top-level GET/HEAD requests reach it. Everything else,
// and package.json, falls through to the usual 404.
const swaggerUiAssets = Router();
swaggerUiAssets.use(swaggerUi.serve);

docsRouter.use((req, res, next) => {
  const isAssetRequest =
    (req.method === "GET" || req.method === "HEAD") &&
    /^\/[^/]+$/.test(req.path) &&
    req.path !== "/package.json";
  if (isAssetRequest) {
    swaggerUiAssets(req, res, next);
    return;
  }
  next();
});
docsRouter.get(
  "/",
  swaggerUi.setup(undefined, {
    customSiteTitle: "mediateka-api docs",
    swaggerOptions: { url: "/docs/openapi.yaml" },
  }),
);
