import { Octokit } from "@octokit/rest";
import { requireEnv } from "../config";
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

const SUPPORTED_FILENAMES = ["dockerfile", "dockerfile.dev", "dockerfile.prod"];

export class GitHubConnector {
  private octokit: Octokit;

  constructor(token = requireEnv("githubToken")) {
    this.octokit = new Octokit({ auth: token });
  }

  private isSupportedFile(path: string): boolean {
    const lower = path.toLowerCase();
    if (SUPPORTED_FILENAMES.some((name) => lower.endsWith(`/${name}`) || lower === name)) {
      return true;
    }
    return SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
  }

  private async fetchFileContent(owner: string, repo: string, path: string): Promise<string> {
    const { data } = await this.octokit.repos.getContent({ owner, repo, path });
    if (Array.isArray(data) || !("content" in data)) {
      throw new Error(`Unexpected directory content at ${path}`);
    }

    const encoding = data.encoding === "base64" ? "base64" : "utf8";
    return Buffer.from(data.content, encoding as BufferEncoding).toString("utf8");
  }

  async fetchRepositoryDocuments(repoFullName: string): Promise<SourceDocument[]> {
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

    const documents: SourceDocument[] = [];
    for (const file of files) {
      if (!file.path) continue;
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
