"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalConnector = void 0;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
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
function isSupportedFile(relativePath) {
    const lower = relativePath.toLowerCase();
    if (SUPPORTED_FILENAMES.some((name) => lower.endsWith(`/${name}`) || lower === name)) {
        return true;
    }
    return SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}
async function walkDirectory(root, current) {
    const entries = await promises_1.default.readdir(current, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
        const fullPath = path_1.default.join(current, entry.name);
        if (entry.isDirectory()) {
            if (IGNORED_DIRECTORIES.has(entry.name)) {
                continue;
            }
            files.push(...(await walkDirectory(root, fullPath)));
        }
        else if (entry.isFile()) {
            const relative = path_1.default.relative(root, fullPath);
            if (isSupportedFile(relative)) {
                files.push(fullPath);
            }
        }
    }
    return files;
}
class LocalConnector {
    constructor(rootPath) {
        this.rootPath = rootPath;
    }
    async fetchDocuments() {
        const absoluteRoot = path_1.default.resolve(this.rootPath);
        const stats = await promises_1.default.stat(absoluteRoot);
        if (!stats.isDirectory()) {
            throw new Error(`Local path is not a directory: ${absoluteRoot}`);
        }
        const files = await walkDirectory(absoluteRoot, absoluteRoot);
        const documents = [];
        for (const file of files) {
            const content = await promises_1.default.readFile(file, "utf8");
            const relativePath = path_1.default.relative(absoluteRoot, file) || path_1.default.basename(file);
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
exports.LocalConnector = LocalConnector;
