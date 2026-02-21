import { GitHubConnector } from "./connectors/githubConnector";
import { SlackConnector } from "./connectors/slackConnector";
import { LocalConnector } from "./connectors/localConnector";
import { DocumentChunker } from "./chunker/documentChunker";
import { OpenAIEmbedder } from "./embeddings/openaiEmbedder";
import { QdrantService } from "./storage/qdrantClient";
import { SourceDocument } from "./types";

const chunker = new DocumentChunker();
const embedder = new OpenAIEmbedder();
const qdrant = new QdrantService();

async function ingestGithub(repoFullName: string): Promise<void> {
  const github = new GitHubConnector();
  console.log(`Fetching documents from GitHub repo ${repoFullName}...`);
  const documents = await github.fetchRepositoryDocuments(repoFullName);
  console.log(`Fetched ${documents.length} documents.`);
  await processDocuments(documents);
}

async function ingestSlack(channelId: string): Promise<void> {
  const slack = new SlackConnector();
  console.log(`Fetching documents from Slack channel ${channelId} (stub)...`);
  const documents = await slack.fetchChannelDocuments(channelId);
  console.log(`Fetched ${documents.length} documents from Slack stub.`);
  await processDocuments(documents);
}

async function ingestLocal(directory: string): Promise<void> {
  const local = new LocalConnector(directory);
  console.log(`Scanning local directory ${directory}...`);
  const documents = await local.fetchDocuments();
  console.log(`Fetched ${documents.length} documents from local path.`);
  await processDocuments(documents);
}

async function processDocuments(documents: SourceDocument[]): Promise<void> {
  if (documents.length === 0) {
    console.warn("No documents to process.");
    return;
  }

  const chunks = documents.flatMap((doc) => chunker.chunkDocument(doc));
  console.log(`Generated ${chunks.length} chunks.`);

  const embedded = await embedder.embedChunks(chunks);
  console.log(`Embedded ${embedded.length} chunks.`);

  await qdrant.ensureCollection(embedded[0].embedding.length);
  await qdrant.upsertChunks(embedded);
  console.log("Upserted embeddings into Qdrant.");
}

function printUsage(): void {
  console.log("Usage: node ingest.js <github|slack|local> <identifier>\n");
  console.log("Examples:");
  console.log("  node ingest.js github owner/repo");
  console.log("  node ingest.js slack C12345678");
  console.log("  node ingest.js local ./clients/bkwire/src-v3/docs");
}

async function main(): Promise<void> {
  const [, , connector, identifier] = process.argv;
  if (!connector || !identifier) {
    printUsage();
    process.exit(1);
  }

  switch (connector) {
    case "github":
      await ingestGithub(identifier);
      break;
    case "slack":
      await ingestSlack(identifier);
      break;
    case "local":
      await ingestLocal(identifier);
      break;
    default:
      printUsage();
      process.exit(1);
  }
}

main().catch((error) => {
  console.error("Ingestion failed:", error);
  process.exit(1);
});
