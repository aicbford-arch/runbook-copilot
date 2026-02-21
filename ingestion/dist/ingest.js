"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const githubConnector_1 = require("./connectors/githubConnector");
const slackConnector_1 = require("./connectors/slackConnector");
const localConnector_1 = require("./connectors/localConnector");
const documentChunker_1 = require("./chunker/documentChunker");
const openaiEmbedder_1 = require("./embeddings/openaiEmbedder");
const qdrantClient_1 = require("./storage/qdrantClient");
const chunker = new documentChunker_1.DocumentChunker();
const embedder = new openaiEmbedder_1.OpenAIEmbedder();
const qdrant = new qdrantClient_1.QdrantService();
async function ingestGithub(repoFullName) {
    const github = new githubConnector_1.GitHubConnector();
    console.log(`Fetching documents from GitHub repo ${repoFullName}...`);
    const documents = await github.fetchRepositoryDocuments(repoFullName);
    console.log(`Fetched ${documents.length} documents.`);
    await processDocuments(documents);
}
async function ingestSlack(channelId) {
    const slack = new slackConnector_1.SlackConnector();
    console.log(`Fetching documents from Slack channel ${channelId} (stub)...`);
    const documents = await slack.fetchChannelDocuments(channelId);
    console.log(`Fetched ${documents.length} documents from Slack stub.`);
    await processDocuments(documents);
}
async function ingestLocal(directory) {
    const local = new localConnector_1.LocalConnector(directory);
    console.log(`Scanning local directory ${directory}...`);
    const documents = await local.fetchDocuments();
    console.log(`Fetched ${documents.length} documents from local path.`);
    await processDocuments(documents);
}
async function processDocuments(documents) {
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
function printUsage() {
    console.log("Usage: node ingest.js <github|slack|local> <identifier>\n");
    console.log("Examples:");
    console.log("  node ingest.js github owner/repo");
    console.log("  node ingest.js slack C12345678");
    console.log("  node ingest.js local ./clients/bkwire/src-v3/docs");
}
async function main() {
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
