import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const rootDir = process.cwd();

function resolveCandidate(basePath) {
  if (fs.existsSync(basePath) && fs.statSync(basePath).isFile()) {
    return basePath;
  }
  for (const ext of [".ts", ".tsx"]) {
    if (fs.existsSync(`${basePath}${ext}`)) {
      return `${basePath}${ext}`;
    }
  }
  for (const indexFile of ["index.ts", "index.tsx"]) {
    const candidate = path.join(basePath, indexFile);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const target = path.join(rootDir, "src", specifier.slice(2));
      const candidate = resolveCandidate(target) ?? target;
      return nextResolve(pathToFileURL(candidate).href, context);
    }

    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !path.extname(specifier) &&
      context.parentURL
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const candidate = resolveCandidate(path.resolve(parentDir, specifier));
      if (candidate) {
        return nextResolve(pathToFileURL(candidate).href, context);
      }
    }

    if (specifier === "next/server") {
      return nextResolve("next/server.js", context);
    }

    return nextResolve(specifier, context);
  },
});
