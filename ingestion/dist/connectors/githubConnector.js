"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GitHubConnector = void 0;
const rest_1 = require("@octokit/rest");
const config_1 = require("../config");
const SUPPORTED_EXTENSIONS = [
    ".md",
    ".markdown",
    ".hcl",
    ".tf",
    ".tfvars",
    ".yaml",
    ".yml",
];
const SUPPORTED_FILENAMES = ["dockerfile", "dockerfile.dev", "dockerfile.prod"];
class GitHubConnector {
    constructor(token = (0, config_1.requireEnv)("githubToken")) {
        this.octokit = new rest_1.Octokit({ auth: token });
    }
    isSupportedFile(path) {
        const lower = path.toLowerCase();
        if (SUPPORTED_FILENAMES.some((name) => lower.endsWith(`/${name}`) || lower === name)) {
            return true;
        }
        return SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    }
    async fetchFileContent(owner, repo, path) {
        const { data } = await this.octokit.repos.getContent({ owner, repo, path });
        if (Array.isArray(data) || !("content" in data)) {
            throw new Error(`Unexpected directory content at ${path}`);
        }
        const encoding = data.encoding === "base64" ? "base64" : "utf8";
        return Buffer.from(data.content, encoding).toString("utf8");
    }
    async fetchRepositoryDocuments(repoFullName) {
        const [owner, repo] = repoFullName.split("/");
        if (!owner || !repo) {
            throw new Error(`Invalid repository identifier: ${repoFullName}`);
        }
        const repoInfo = await this.octokit.repos.get({ owner, repo });
        const defaultBranch = repoInfo.data.default_branch;
        const ref = await this.octokit.git.getRef({ owner, repo, ref: `heads/${defaultBranch}` });
        const tree = await this.octokit.git.getTree({
            owner,
            repo,
            tree_sha: ref.data.object.sha,
            recursive: "1",
        });
        const files = tree.data.tree.filter((node) => node.type === "blob" && node.path && this.isSupportedFile(node.path));
        const documents = [];
        for (const file of files) {
            if (!file.path)
                continue;
            const content = await this.fetchFileContent(owner, repo, file.path);
            documents.push({
                id: `${repoFullName}:${file.path}`,
                content,
                metadata: {
                    source: "github",
                    repo: repoFullName,
                    path: file.path,
                    sha: file.sha,
                },
            });
        }
        return documents;
    }
}
exports.GitHubConnector = GitHubConnector;
