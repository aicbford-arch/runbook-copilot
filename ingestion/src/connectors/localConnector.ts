import fs from "fs/promises";
import path from "path";
import { SourceDocument } from "../types";

const SUPPORTED_EXTENSIONS = [
  ".md",
  ".markdown",
  ".hcl",
  ".tf",
  ".tfvars",
  ".yaml",
  ".yml",
];

const SUPPORTED_FILENAMES = [
  "dockerfile",
  "dockerfile.dev",
  "dockerfile.prod",
];

const IGNORED_DIRECTORIES = new Set([
  ".git",
  "node_modules",
  "dist",
  "build",
  ".next",
  "out",
  "coverage",
  "logs",
  "__pycache__",
]);

function isSupportedFile(relativePath: string): boolean {
  const lower = relativePath.toLowerCase();
  if (SUPPORTED_FILENAMES.some((name) => lower.endsWith(`/${name}`) || lower === name)) {
    return true;
  }
  return SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

async function walkDirectory(root: string, current: string): Promise<string[]> {
  const entries = await fs.readdir(current, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(current, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRECTORIES.has(entry.name)) {
        continue;
      }
      files.push(...(await walkDirectory(root, fullPath)));
    } else if (entry.isFile()) {
      const relative = path.relative(root, fullPath);
      if (isSupportedFile(relative)) {
        files.push(fullPath);
      }
    }
  }

  return files;
}

export class LocalConnector {
  constructor(private readonly rootPath: string) {}

  async fetchDocuments(): Promise<SourceDocument[]> {
    const absoluteRoot = path.resolve(this.rootPath);
    const stats = await fs.stat(absoluteRoot);
    if (!stats.isDirectory()) {
      throw new Error(`Local path is not a directory: ${absoluteRoot}`);
    }

    const files = await walkDirectory(absoluteRoot, absoluteRoot);

    const documents: SourceDocument[] = [];
    for (const file of files) {
      const content = await fs.readFile(file, "utf8");
      const relativePath = path.relative(absoluteRoot, file) || path.basename(file);
      documents.push({
        id: `${absoluteRoot}:${relativePath}`,
        content,
        metadata: {
          source: "local",
          root: absoluteRoot,
          path: relativePath,
        },
      });
    }

    return documents;
  }
}
