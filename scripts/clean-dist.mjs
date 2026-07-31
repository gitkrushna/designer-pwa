import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { URL, fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

await rm(resolve(root, "dist"), { recursive: true, force: true });
