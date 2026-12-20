import catchAsync from "@/utils/catchAsync";
import { Scalar } from "@scalar/express-api-reference";
import type { Response } from "express";
import { Router } from "express";
import helmet from "helmet";
import { randomBytes } from "node:crypto";
import type { ServerResponse } from "node:http";
import { createOpenApiDocument } from "./openapi";

const scalarCdn =
  "https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.89.0/dist/browser/standalone.js";

type DocsLocals = { docsNonce: string };

const nonceSource = (_req: unknown, res: ServerResponse) => {
  const { docsNonce } = (res as Response<unknown, DocsLocals>).locals;
  return `'nonce-${docsNonce}'`;
};

const docsCsp = helmet.contentSecurityPolicy({
  directives: {
    scriptSrc: [nonceSource, scalarCdn],
    // The pinned bundle's default theme is injected without a nonce.
    styleSrc: [nonceSource, "'sha256-UJ/OXwmK0FRaUNx6TP7A2UmJa/yW+fshl/tMF+bkz/I='"],
    // Scalar sets style attributes on its UI elements at runtime.
    styleSrcAttr: ["'unsafe-inline'"],
    fontSrc: ["'none'"],
    connectSrc: ["'self'"],
    upgradeInsecureRequests: null,
  },
});

export default function createDocsRoute() {
  const docsRoute = Router({ caseSensitive: true });
  const openApiDocument = createOpenApiDocument();

  docsRoute.get(
    "/openapi.json",
    catchAsync((_req, res) => {
      res.json(openApiDocument);
    }),
  );

  docsRoute.get<"/docs", never, string, unknown, Params, DocsLocals>(
    "/docs",
    (_req, res, next) => {
      res.locals.docsNonce = randomBytes(16).toString("base64");
      res.setHeader("Cache-Control", "no-store");
      next();
    },
    docsCsp,
    (req, res, next) => {
      return Scalar({
        cdn: scalarCdn,
        nonce: res.locals.docsNonce,
        url: "/openapi.json",
        telemetry: false,
        persistAuth: false,
        proxyUrl: "",
        hideClientButton: true,
      })(req, res, next);
    },
  );

  return docsRoute;
}
