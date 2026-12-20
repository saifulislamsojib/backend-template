import { prettifyError, z } from "zod";

const node_envs = ["development", "test", "staging", "production"] as const;
const log_levels = ["trace", "debug", "info", "warn", "error", "fatal", "silent"] as const;

const decimalInteger = (min: number, max: number) =>
  z.string().regex(/^\d+$/).transform(Number).pipe(z.int().min(min).max(max));

const port = decimalInteger(1, 65535);
// Bound durations in seconds so JWT/cookie and Redis millisecond conversions remain exact.
const maxLifetimeSeconds = 2 ** 31 - 1;

export const envValidationSchema = z.object({
  NODE_ENV: z.enum(node_envs).default("development"),
  API_DOCS_ENABLED: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  DB_URI: z.url().trim(),
  APP_KEY: z.string().trim().min(8),
  JWT_ACCESS_SECRET: z.string().trim().min(10),
  JWT_ACCESS_EXPIRES_IN_MINUTES: decimalInteger(1, Math.floor(maxLifetimeSeconds / 60)).default(
    10080,
  ),
  CLIENT_ORIGIN: z.url().trim(),
  LOG_LEVEL: z.enum(log_levels).default("info"),
  REDIS_HOST: z.string().trim().default("localhost"),
  REDIS_PORT: port.default(6379),
  PORT: port.default(8080),
  BCRYPT_SALT_ROUNDS: decimalInteger(4, 31),
  REDIS_CACHE_REVALIDATE_TIME_IN_SECONDS: decimalInteger(1, maxLifetimeSeconds).default(86400),
  REDIS_CACHE_KEY_PREFIX: z.string().trim().min(8).default("backend-template"),
});

const { error, data } = envValidationSchema.safeParse(process.env);

if (!data) {
  console.error(prettifyError(error), "Environment Variable validation error");
  process.exit(1);
}

export default Object.freeze(data);
