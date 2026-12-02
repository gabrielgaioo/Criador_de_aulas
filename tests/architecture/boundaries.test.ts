import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "src");

function collectTsFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      files.push(full);
    }
  }
  return files;
}

function extractImports(fileContent: string): string[] {
  const imports: string[] = [];
  const staticRegex =
    /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']/g;
  let match: RegExpExecArray | null;
  while ((match = staticRegex.exec(fileContent)) !== null) {
    imports.push(match[1]);
  }
  const dynamicRegex = /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g;
  while ((match = dynamicRegex.exec(fileContent)) !== null) {
    imports.push(match[1]);
  }
  return imports;
}

function normalizeSrcPath(absPath: string): string | null {
  const rel = path.relative(SRC_DIR, absPath);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    return null;
  }
  return rel.replace(/\\/g, "/").replace(/\.(?:ts|tsx|js|mjs)$/, "").replace(/\/index$/, "");
}

type ResolvedImport =
  | { kind: "src"; path: string; raw: string }
  | { kind: "external"; specifier: string };

function resolveImport(file: string, specifier: string): ResolvedImport {
  if (specifier.startsWith("@/")) {
    const abs = path.join(SRC_DIR, specifier.slice(2));
    const norm = normalizeSrcPath(abs);
    if (norm !== null) {
      return { kind: "src", path: norm, raw: specifier };
    }
  }

  if (specifier.startsWith("./") || specifier.startsWith("../")) {
    const abs = path.resolve(path.dirname(file), specifier);
    const norm = normalizeSrcPath(abs);
    if (norm !== null) {
      return { kind: "src", path: norm, raw: specifier };
    }
    return { kind: "external", specifier: path.relative(ROOT, abs).replace(/\\/g, "/") };
  }

  return { kind: "external", specifier };
}

function matchesPrefix(target: string, prefix: string): boolean {
  return target === prefix || target.startsWith(`${prefix}/`);
}

test("src/domain não depende de frameworks, SDKs externos ou camadas superiores", () => {
  const domainFiles = collectTsFiles(path.join(SRC_DIR, "domain"));
  assert.equal(domainFiles.length > 0, true);

  const forbiddenExternal = ["next", "react", "@google/genai"];
  const forbiddenSrcLayers = ["application", "infrastructure", "features", "app"];

  for (const file of domainFiles) {
    const imports = extractImports(fs.readFileSync(file, "utf8"));
    for (const specifier of imports) {
      const resolved = resolveImport(file, specifier);
      if (resolved.kind === "external") {
        for (const forbidden of forbiddenExternal) {
          assert.equal(
            matchesPrefix(resolved.specifier, forbidden),
            false,
            `Arquivo de domínio ${path.relative(ROOT, file)} importa dependência proibida: ${specifier}`
          );
        }
      } else {
        for (const layer of forbiddenSrcLayers) {
          assert.equal(
            matchesPrefix(resolved.path, layer),
            false,
            `Arquivo de domínio ${path.relative(ROOT, file)} invade camada ${layer}: ${specifier} -> src/${resolved.path}`
          );
        }
      }
    }
  }
});

test("src/application depende apenas de src/domain e seus próprios módulos internos", () => {
  const appFiles = collectTsFiles(path.join(SRC_DIR, "application"));
  assert.equal(appFiles.length > 0, true);

  for (const file of appFiles) {
    const imports = extractImports(fs.readFileSync(file, "utf8"));
    for (const specifier of imports) {
      const resolved = resolveImport(file, specifier);
      assert.equal(
        resolved.kind,
        "src",
        `Caso de uso ${path.relative(ROOT, file)} importa pacote externo proibido: ${specifier}`
      );
      if (resolved.kind === "src") {
        const allowed =
          matchesPrefix(resolved.path, "domain") || matchesPrefix(resolved.path, "application");
        assert.equal(
          allowed,
          true,
          `Caso de uso ${path.relative(ROOT, file)} importa camada proibida: ${specifier} -> src/${resolved.path}`
        );
      }
    }
  }
});

test("src/features não importa infrastructure/ai, infrastructure/demo, app, application nem @google/genai", () => {
  const featureFiles = collectTsFiles(path.join(SRC_DIR, "features"));
  assert.equal(featureFiles.length > 0, true);

  const forbiddenSrcPrefixes = [
    "infrastructure/ai",
    "infrastructure/demo",
    "app",
    "application",
  ];

  for (const file of featureFiles) {
    const imports = extractImports(fs.readFileSync(file, "utf8"));
    for (const specifier of imports) {
      const resolved = resolveImport(file, specifier);
      if (resolved.kind === "external") {
        assert.equal(
          matchesPrefix(resolved.specifier, "@google/genai"),
          false,
          `UI ${path.relative(ROOT, file)} importa @google/genai diretamente: ${specifier}`
        );
      } else {
        for (const forbidden of forbiddenSrcPrefixes) {
          assert.equal(
            matchesPrefix(resolved.path, forbidden),
            false,
            `UI ${path.relative(ROOT, file)} importa módulo proibido: ${specifier} -> src/${resolved.path}`
          );
        }
        const allowed =
          matchesPrefix(resolved.path, "features") ||
          matchesPrefix(resolved.path, "domain") ||
          matchesPrefix(resolved.path, "infrastructure/storage");
        assert.equal(
          allowed,
          true,
          `UI ${path.relative(ROOT, file)} importa módulo fora da lista permitida (domain, infrastructure/storage, features): ${specifier} -> src/${resolved.path}`
        );
      }
    }
  }
});

test("src/app/api/* respeita a Regra 5 da Spec 00 (sem @google/genai, pedagogy-audit ou enem-prompt)", () => {
  const apiFiles = collectTsFiles(path.join(SRC_DIR, "app", "api"));
  assert.equal(apiFiles.length > 0, true);

  const forbiddenSrcModules = [
    "domain/enem/pedagogy-audit",
    "infrastructure/ai/enem-prompt",
  ];

  for (const file of apiFiles) {
    const imports = extractImports(fs.readFileSync(file, "utf8"));
    for (const specifier of imports) {
      const resolved = resolveImport(file, specifier);
      if (resolved.kind === "external") {
        assert.equal(
          matchesPrefix(resolved.specifier, "@google/genai"),
          false,
          `Rota de API ${path.relative(ROOT, file)} importa @google/genai diretamente: ${specifier}`
        );
      } else {
        for (const forbidden of forbiddenSrcModules) {
          assert.equal(
            matchesPrefix(resolved.path, forbidden),
            false,
            `Rota de API ${path.relative(ROOT, file)} viola Regra 5 da Spec 00 importando ${specifier} -> src/${resolved.path}`
          );
        }
      }
    }
  }
});

test("@google/genai fica confinado estritamente a src/infrastructure/ai/", () => {
  const allSrcFiles = collectTsFiles(SRC_DIR);
  const aiDir = path.join(SRC_DIR, "infrastructure", "ai");

  for (const file of allSrcFiles) {
    const isInsideAiInfra = file.startsWith(`${aiDir}${path.sep}`);
    if (isInsideAiInfra) continue;

    const imports = extractImports(fs.readFileSync(file, "utf8"));
    assert.equal(
      imports.some((spec) => matchesPrefix(spec, "@google/genai")),
      false,
      `SDK @google/genai vazou para fora de src/infrastructure/ai/: ${path.relative(ROOT, file)}`
    );
  }
});

test("src/infrastructure/media não existe mais após a remoção da geração de imagens", () => {
  assert.equal(fs.existsSync(path.join(SRC_DIR, "infrastructure", "media")), false);
});

test("skills isoladas e specs base existem e seguem a estrutura esperada", () => {
  const roles = ["cto-architect", "domain-pedagogy", "backend-ai", "frontend-ui", "qa-spec"];
  for (const role of roles) {
    const skillPath = path.join(ROOT, ".agents", "skills", role, "SKILL.md");
    assert.equal(fs.existsSync(skillPath), true, `Skill ausente: ${skillPath}`);
    const content = fs.readFileSync(skillPath, "utf8");
    assert.match(content, /^---\r?\nname:\s*.+/);
    assert.match(content, /\ndescription:\s*/);
  }

  for (const spec of [
    "00-architecture.md",
    "01-domain-pedagogy.md",
    "02-api-contracts.md",
    "03-workspace-ux.md",
    "backlog.md",
  ]) {
    const specPath = path.join(ROOT, "specs", spec);
    assert.equal(fs.existsSync(specPath), true, `Spec ausente: ${specPath}`);
  }
});
