import { writeFile } from "node:fs/promises";
import { createOpenApiDocument } from "./openapi";

await writeFile("openapi.json", `${JSON.stringify(createOpenApiDocument(), null, 2)}\n`);
