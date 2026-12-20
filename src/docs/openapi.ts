import packageJson from "@/../package.json" with { type: "json" };
import { ERROR_TYPE, type ErrorType } from "@/errors/error.const";
import authValidation from "@/modules/auth/auth.validation";
import { userRoles } from "@/modules/user/user.constant";
import { EndpointsFactory, ResultHandler } from "express-zod-api";
import { Documentation } from "express-zod-api/documentation";
import { status } from "http-status";
import { STATUS_CODES } from "node:http";
import { z } from "zod";

const authCookieName = "access-token";
const appKeyHeader = "x-app-key";
const protectedAuthentication =
  `Send the ${authCookieName} cookie, or send both a valid ${appKeyHeader} and a bearer JWT. ` +
  "A valid app key selects bearer authentication even if a cookie is present.";
const appKeyDescription = "A valid app key includes the access JWT in the response body.";

const describePassword = (schema: z.ZodString) => {
  return schema.meta({
    description: [
      "After trimming, at least 8 characters with an uppercase letter (A–Z), a lowercase",
      'letter (a–z), a digit (0–9), and a special character from `!@/$%^&*(),.?":{}|<>`.',
      schema.description,
    ]
      .filter(Boolean)
      .join(" "),
    format: "password",
    minLength: 8,
    writeOnly: true,
  });
};

const registerInput = authValidation.registerUserSchema.extend({
  password: describePassword(authValidation.registerUserSchema.shape.password),
});
const loginInput = authValidation.loginUserSchema.extend({
  password: describePassword(authValidation.loginUserSchema.shape.password),
});
const changePasswordInput = authValidation.changePasswordSchema.extend({
  currentPassword: describePassword(authValidation.changePasswordSchema.shape.currentPassword),
  newPassword: describePassword(authValidation.changePasswordSchema.shape.newPassword),
});

const publicUser = z.object({
  _id: z.string().regex(/^[a-f0-9]{24}$/),
  name: z.string(),
  email: z.email(),
  role: z.enum(userRoles),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
const session = z.object({
  user: publicUser,
  token: z.string().describe(appKeyDescription).optional(),
});

const success = (statusCode: number, data: z.ZodObject) => {
  return z.object({
    success: z.literal(true),
    statusCode: z.literal(statusCode),
    message: z.string(),
    data,
  });
};

const failure = (statusCode: number, ...types: [ErrorType, ...ErrorType[]]) => ({
  statusCode,
  schema: z.object({
    success: z.literal(false),
    statusCode: z.literal(statusCode),
    message: z.string(),
    type: z.literal(types),
    stack: z.string().describe("Available only in development when a stack is present.").optional(),
  }),
});

const errors = {
  authentication: failure(status.UNAUTHORIZED, ERROR_TYPE.unauthorized),
  forbidden: failure(status.FORBIDDEN, ERROR_TYPE.forbidden),
  notFound: failure(status.NOT_FOUND, ERROR_TYPE.notFound),
  bodyTooLarge: failure(status.REQUEST_ENTITY_TOO_LARGE, ERROR_TYPE.validationError),
  rateLimit: failure(status.TOO_MANY_REQUESTS, ERROR_TYPE.appError),
  server: failure(status.INTERNAL_SERVER_ERROR, ERROR_TYPE.serverError),
};

// These endpoint declarations are traversed only by the documentation generator.
const documentationOnly = (): never => {
  throw new Error("OpenAPI endpoint declarations cannot handle requests");
};

const endpoints = (statusCode: number, ...negative: ReturnType<typeof failure>[]) =>
  new EndpointsFactory(
    new ResultHandler({
      positive: (schema) => ({ statusCode, schema }),
      negative: [...negative, errors.server],
      handler: documentationOnly,
    }),
  );

const withOptionalAppKey = (factory: ReturnType<typeof endpoints>) =>
  factory.addMiddleware({
    input: z.object({ [appKeyHeader]: z.string().describe(appKeyDescription).optional() }),
    handler: documentationOnly,
  });

const withAuthentication = (factory: ReturnType<typeof endpoints>) =>
  factory.addMiddleware({
    security: {
      or: [
        { type: "cookie", name: authCookieName },
        {
          and: [
            { type: "header", name: appKeyHeader },
            { type: "bearer", format: "JWT" },
          ],
        },
      ],
    },
    handler: documentationOnly,
  });

const register = withOptionalAppKey(
  endpoints(
    status.CREATED,
    failure(
      status.BAD_REQUEST,
      ERROR_TYPE.validationError,
      ERROR_TYPE.appError,
      ERROR_TYPE.duplicateEntry,
    ),
    errors.bodyTooLarge,
    errors.rateLimit,
  ),
).build({
  method: "post",
  operationId: "registerUser",
  tag: "Auth",
  summary: "Register a user",
  description: `Creates an account and sets the session cookie. ${appKeyDescription}`,
  input: registerInput,
  output: success(status.CREATED, session),
  handler: documentationOnly,
});

const login = withOptionalAppKey(
  endpoints(
    status.OK,
    failure(status.BAD_REQUEST, ERROR_TYPE.validationError),
    errors.authentication,
    errors.bodyTooLarge,
    errors.rateLimit,
  ),
).build({
  method: "post",
  operationId: "loginUser",
  tag: "Auth",
  summary: "Log in",
  description: `Verifies credentials and sets the session cookie. ${appKeyDescription}`,
  input: loginInput,
  output: success(status.OK, session),
  handler: documentationOnly,
});

const me = withAuthentication(
  endpoints(
    status.OK,
    failure(status.BAD_REQUEST, ERROR_TYPE.castError),
    errors.authentication,
    errors.forbidden,
  ),
).build({
  operationId: "getCurrentUser",
  tag: "Auth",
  summary: "Get the current user",
  description: protectedAuthentication,
  output: success(status.OK, publicUser),
  handler: documentationOnly,
});

const changePassword = withAuthentication(
  endpoints(
    status.OK,
    failure(
      status.BAD_REQUEST,
      ERROR_TYPE.validationError,
      ERROR_TYPE.appError,
      ERROR_TYPE.castError,
    ),
    errors.authentication,
    errors.forbidden,
    errors.notFound,
    errors.bodyTooLarge,
  ),
).build({
  method: "post",
  operationId: "changePassword",
  tag: "Auth",
  summary: "Change password",
  description:
    "The new password must differ from the current password after trimming. " +
    `A successful change sets a new session cookie. ${protectedAuthentication} ${appKeyDescription}`,
  input: changePasswordInput,
  output: success(status.OK, session),
  handler: documentationOnly,
});

const root = endpoints(status.OK).build({
  operationId: "getServerInfo",
  summary: "Get server information",
  output: success(status.OK, z.object({ name: z.string(), version: z.string() })),
  handler: documentationOnly,
});

const health = endpoints(status.OK).build({
  operationId: "getHealth",
  summary: "Check whether the server is running",
  output: success(status.OK, z.object({ status: z.literal("up"), version: z.string() })),
  handler: documentationOnly,
});

const authPath = "/api/v1/auth";
const sessionResponses = [
  [`${authPath}/register`, status.CREATED],
  [`${authPath}/login`, status.OK],
  [`${authPath}/change-password`, status.OK],
] as const;

type OpenApiDocument = ReturnType<Documentation["getSpec"]>;
type OpenApiResponses = NonNullable<NonNullable<OpenApiDocument["components"]>["responses"]>;

export function createOpenApiDocument(): OpenApiDocument {
  const documentation = new Documentation({
    config: { cors: false, inputSources: { post: ["headers", "body"] } },
    hasHeadMethod: false,
    info: {
      title: packageJson.name,
      version: packageJson.version,
      description: packageJson.description,
    },
    routing: {
      "": root,
      api: { v1: { health, auth: { register, login, me, "change-password": changePassword } } },
    },
    descriptions: {
      positiveResponse: ({ statusCode }) => STATUS_CODES[Number(statusCode)] ?? "Success",
      negativeResponse: ({ statusCode }) => STATUS_CODES[Number(statusCode)] ?? "Error",
    },
  });

  // Omit the generator's undefined optional fields, just as the JSON endpoints do.
  const spec = JSON.parse(documentation.getSpecAsJson()) as OpenApiDocument;

  // The generator depicts one request media type and does not expose response headers.
  for (const [path, statusCode] of sessionResponses) {
    const operation = spec.paths?.[path]?.post;
    const body = operation?.requestBody;
    if (body && "content" in body) {
      const json = body.content["application/json"];
      if (json) body.content["application/x-www-form-urlencoded"] = json;
    }

    const responses: OpenApiResponses | undefined = operation?.responses;
    const response = responses?.[statusCode];
    if (response && !("$ref" in response)) {
      response.headers = {
        "Set-Cookie": {
          description:
            `Sets the ${authCookieName} session cookie with HttpOnly and SameSite=Lax. ` +
            "It also has the Secure attribute outside development.",
          required: true,
          schema: { type: "string" },
        },
      };
    }
  }

  return spec;
}
