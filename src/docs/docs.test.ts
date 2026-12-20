import { status } from "http-status";
import supertest from "supertest";
import { createOpenApiDocument } from "./openapi";

vi.mock("@/configs/redis", () => ({
  default: { sendCommand: vi.fn().mockResolvedValue("test-script-sha") },
}));

// Preserve the registered Mongoose model across app reloads for different environments.
vi.mock(import("@/modules/user/user.model"), (importOriginal) => importOriginal());

const docsPaths = ["/docs", "/openapi.json"] as const;
const scalarScript =
  "https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.89.0/dist/browser/standalone.js";

const authPaths = {
  register: "/api/v1/auth/register",
  login: "/api/v1/auth/login",
  me: "/api/v1/auth/me",
  changePassword: "/api/v1/auth/change-password",
} as const;

type Environment = "development" | "test" | "staging" | "production";
type OpenApiDocument = ReturnType<typeof createOpenApiDocument>;
type OpenApiResponses = NonNullable<OpenApiDocument["components"]>["responses"];
type OpenApiResponse = NonNullable<OpenApiResponses>[string];

const responseSchema = (response: OpenApiResponse | undefined) => {
  const media =
    response && "content" in response ? response.content["application/json"] : undefined;
  return media && "schema" in media ? media.schema : undefined;
};

const loadApp = async (environment: Environment, docsEnabled?: "true" | "false") => {
  vi.resetModules();
  vi.stubEnv("NODE_ENV", environment);
  vi.stubEnv("API_DOCS_ENABLED", docsEnabled);
  vi.stubEnv("LOG_LEVEL", "silent");

  const { default: app } = await import("@/app");
  return supertest(app);
};

describe("API documentation routes", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("serves Scalar HTML in development with matching, per-response CSP nonces", async () => {
    const request = await loadApp("development");
    const [docs, nextDocs, root, json] = await Promise.all([
      request.get("/docs"),
      request.get("/docs"),
      request.get("/"),
      request.get("/openapi.json"),
    ]);

    expect(docs.status).toBe(status.OK);
    expect(docs.headers["content-type"]).toMatch(/^text\/html\b/);
    expect(docs.headers["cache-control"]).toBe("no-store");
    expect(docs.text).toContain(`src="${scalarScript}"`);
    expect(docs.text).toMatch(/"url"\s*:\s*"\/openapi\.json"/);

    const docsPolicy = docs.headers["content-security-policy"] ?? "";
    const nonce = /(?:^|;)script-src [^;]*'nonce-([^']+)'/.exec(docsPolicy)?.[1];
    expect(nonce).toBeTruthy();
    const scripts = docs.text.match(/<script\b[^>]*>/g) ?? [];
    expect(scripts).not.toHaveLength(0);
    for (const script of scripts) {
      expect(script).toContain(`nonce="${nonce}"`);
    }
    expect(docsPolicy).toContain(scalarScript);
    expect(docsPolicy).not.toMatch(/(?:^|;)script-src [^;]*'unsafe-inline'/);
    expect(nextDocs.headers["content-security-policy"]).not.toContain(`'nonce-${nonce}'`);

    expect(root.status).toBe(status.OK);
    expect(json.status).toBe(status.OK);
    expect(root.headers["content-security-policy"]).toContain("script-src 'self'");
    expect(json.headers["content-security-policy"]).toBe(root.headers["content-security-policy"]);
  });

  it("serves the raw OpenAPI 3.2 document when explicitly enabled in test", async () => {
    const request = await loadApp("test", "true");
    const [docs, json] = await Promise.all([request.get("/docs"), request.get("/openapi.json")]);

    expect(docs.status).toBe(status.OK);
    expect(json.status).toBe(status.OK);
    expect(json.headers["content-type"]).toMatch(/^application\/json\b/);
    expect(json.body).toMatchObject({ openapi: "3.2.0" });
    expect(json.body).toStrictEqual(createOpenApiDocument());
    expect(json.body).not.toHaveProperty("success");
  });

  it.each<{ environment: Environment; docsEnabled?: "false" }>([
    { environment: "test" },
    { environment: "staging" },
    { environment: "production" },
    { environment: "development", docsEnabled: "false" },
  ])(
    "hides both documentation routes in $environment when disabled",
    async ({ environment, docsEnabled }) => {
      const request = await loadApp(environment, docsEnabled);
      const responses = await Promise.all(docsPaths.map((path) => request.get(path)));

      for (const response of responses) {
        expect(response.status).toBe(status.NOT_FOUND);
        expect(response.body).toMatchObject({
          success: false,
          statusCode: status.NOT_FOUND,
          type: "notFound",
        });
      }
    },
  );

  it("only accepts the literal true and false environment values", async () => {
    const { envValidationSchema } = await import("@/configs/env");
    const docsSchema = envValidationSchema.shape.API_DOCS_ENABLED;

    expect(docsSchema.parse("true")).toBe(true);
    expect(docsSchema.parse("false")).toBe(false);
    expect(docsSchema.parse(undefined)).toBeUndefined();
    for (const invalid of ["TRUE", "1", "", " true "]) {
      expect(docsSchema.safeParse(invalid).success).toBe(false);
    }
  });
});

describe("OpenAPI operations", () => {
  const operations = [
    { path: "/", method: "get", statuses: [status.OK, status.INTERNAL_SERVER_ERROR] },
    { path: "/api/v1/health", method: "get", statuses: [status.OK, status.INTERNAL_SERVER_ERROR] },
    {
      path: authPaths.register,
      method: "post",
      statuses: [
        status.CREATED,
        status.BAD_REQUEST,
        status.REQUEST_ENTITY_TOO_LARGE,
        status.TOO_MANY_REQUESTS,
        status.INTERNAL_SERVER_ERROR,
      ],
    },
    {
      path: authPaths.login,
      method: "post",
      statuses: [
        status.OK,
        status.BAD_REQUEST,
        status.UNAUTHORIZED,
        status.REQUEST_ENTITY_TOO_LARGE,
        status.TOO_MANY_REQUESTS,
        status.INTERNAL_SERVER_ERROR,
      ],
    },
    {
      path: authPaths.me,
      method: "get",
      statuses: [
        status.OK,
        status.BAD_REQUEST,
        status.UNAUTHORIZED,
        status.FORBIDDEN,
        status.INTERNAL_SERVER_ERROR,
      ],
    },
    {
      path: authPaths.changePassword,
      method: "post",
      statuses: [
        status.OK,
        status.BAD_REQUEST,
        status.UNAUTHORIZED,
        status.FORBIDDEN,
        status.NOT_FOUND,
        status.REQUEST_ENTITY_TOO_LARGE,
        status.INTERNAL_SERVER_ERROR,
      ],
    },
  ] as const;

  it("documents the application's methods and response statuses", () => {
    const { paths } = createOpenApiDocument();

    expect(Object.keys(paths ?? {}).sort()).toEqual(operations.map(({ path }) => path).sort());
    for (const { path, method, statuses } of operations) {
      const responses = paths?.[path]?.[method]?.responses;
      expect(Object.keys(responses ?? {}).sort()).toEqual(statuses.map(String).sort());
    }
  });

  it("allows cookie OR (bearer JWT AND app key) on protected operations", () => {
    const { paths, components } = createOpenApiDocument();
    const securitySchemes = Object.entries(components?.securitySchemes ?? {});
    expect(securitySchemes).toHaveLength(3);

    const cookie = securitySchemes.find(([, scheme]) => "in" in scheme && scheme.in === "cookie");
    const appKey = securitySchemes.find(([, scheme]) => "in" in scheme && scheme.in === "header");
    const bearer = securitySchemes.find(
      ([, scheme]) => "scheme" in scheme && scheme.scheme === "bearer",
    );
    expect(cookie?.[1]).toMatchObject({ type: "apiKey", in: "cookie", name: "access-token" });
    expect(appKey?.[1]).toMatchObject({ type: "apiKey", in: "header", name: "x-app-key" });
    expect(bearer?.[1]).toMatchObject({ type: "http", scheme: "bearer", bearerFormat: "JWT" });

    const alternatives = [{ [cookie![0]]: [] }, { [appKey![0]]: [], [bearer![0]]: [] }];
    for (const operation of [paths?.[authPaths.me]?.get, paths?.[authPaths.changePassword]?.post]) {
      expect(operation?.security).toHaveLength(2);
      expect(operation?.security).toEqual(expect.arrayContaining(alternatives));
    }

    for (const path of [authPaths.register, authPaths.login]) {
      const operation = paths?.[path]?.post;
      expect(operation?.security ?? []).toEqual([]);
      expect(operation?.parameters).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ in: "header", name: "x-app-key", required: false }),
        ]),
      );
    }
  });

  it("documents request fields, session cookies, and the optional response token", () => {
    const { paths } = createOpenApiDocument();
    const sessions = [
      {
        path: authPaths.register,
        responseStatus: status.CREATED,
        fields: ["name", "email", "password"],
      },
      { path: authPaths.login, responseStatus: status.OK, fields: ["email", "password"] },
      {
        path: authPaths.changePassword,
        responseStatus: status.OK,
        fields: ["currentPassword", "newPassword"],
      },
    ];

    for (const { path, responseStatus, fields } of sessions) {
      const operation = paths?.[path]?.post;
      const requestBody = operation?.requestBody;
      const bodyContent = requestBody && "content" in requestBody ? requestBody.content : undefined;
      const json = bodyContent?.["application/json"];
      expect(json).toHaveProperty("schema.type", "object");
      expect(json).toHaveProperty("schema.required", expect.arrayContaining(fields));
      expect(json).toHaveProperty("schema.required.length", fields.length);
      expect(bodyContent?.["application/x-www-form-urlencoded"]).toEqual(json);

      const responses: OpenApiResponses = operation?.responses;
      const response = responses?.[responseStatus];
      expect(response).toHaveProperty(["headers", "Set-Cookie"]);
      const schema = responseSchema(response);
      expect(schema).toMatchObject({
        properties: {
          success: { const: true },
          statusCode: { const: responseStatus },
          message: { type: "string" },
          data: {
            required: ["user"],
            properties: {
              user: { type: "object" },
              token: { type: "string" },
            },
          },
        },
      });
      expect(schema).not.toHaveProperty("properties.data.properties.user.properties.password");
      expect(schema).not.toHaveProperty("properties.data.properties.user.properties.passwordHash");
    }
  });

  it("documents the validation and authorization error envelopes", () => {
    const { paths } = createOpenApiDocument();
    const loginResponses: OpenApiResponses = paths?.[authPaths.login]?.post?.responses;
    const protectedResponses: OpenApiResponses = paths?.[authPaths.me]?.get?.responses;

    for (const [response, responseStatus, errorType] of [
      [loginResponses?.[status.BAD_REQUEST], status.BAD_REQUEST, "validationError"],
      [
        loginResponses?.[status.REQUEST_ENTITY_TOO_LARGE],
        status.REQUEST_ENTITY_TOO_LARGE,
        "validationError",
      ],
      [protectedResponses?.[status.UNAUTHORIZED], status.UNAUTHORIZED, "unauthorized"],
    ] as const) {
      expect(responseSchema(response)).toMatchObject({
        properties: {
          success: { const: false },
          statusCode: { const: responseStatus },
          type: { const: errorType },
          message: { type: "string" },
        },
      });
    }
  });
});
