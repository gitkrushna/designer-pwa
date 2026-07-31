import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { URL, fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("..", import.meta.url));
const sourcePath = resolve(root, "worker", "index.ts");
const outputDirectory = resolve(root, "dist", "server");
const metadataDirectory = resolve(root, "dist", ".openai");
const hostingConfig = resolve(root, ".openai", "hosting.json");

const source = await readFile(sourcePath, "utf8");
const result = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
    strict: true,
  },
  reportDiagnostics: true,
  fileName: sourcePath,
});

const errors = (result.diagnostics ?? []).filter(
  (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error,
);

if (errors.length > 0) {
  throw new Error(
    errors
      .map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"))
      .join("\n"),
  );
}

await mkdir(outputDirectory, { recursive: true });
await writeFile(resolve(outputDirectory, "index.js"), result.outputText, "utf8");
await mkdir(metadataDirectory, { recursive: true });
await copyFile(hostingConfig, resolve(metadataDirectory, "hosting.json"));
