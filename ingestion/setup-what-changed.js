const { QdrantClient } = require('@qdrant/js-client-rest');
const { OpenAI } = require('openai');
const crypto = require('crypto');

function hashToUuid(value) {
  const hash = crypto.createHash('md5').update(value).digest('hex');
  return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-${hash.substring(12, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
}

const QDRANT_URL = process.env.QDRANT_URL;
const QDRANT_API_KEY = process.env.QDRANT_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const COLLECTION = process.env.QDRANT_COLLECTION || 'runbook_copilot';

const qdrant = new QdrantClient({
  url: QDRANT_URL,
  apiKey: QDRANT_API_KEY,
  checkCompatibility: false
});

const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

async function embedText(text) {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text
  });
  return response.data[0].embedding;
}

async function main() {
  console.log('Step 1: Creating timestamp index...');
  
  await qdrant.createPayloadIndex(COLLECTION, {
    field_name: 'timestamp',
    field_schema: 'integer'
  });
  
  console.log('✓ Timestamp index created');

  console.log('\nStep 2: Creating type and category indexes...');
  
  await qdrant.createPayloadIndex(COLLECTION, {
    field_name: 'type',
    field_schema: 'keyword'
  });
  
  await qdrant.createPayloadIndex(COLLECTION, {
    field_name: 'category',
    field_schema: 'keyword'
  });
  
  console.log('✓ Type and category indexes created');

  console.log('\nStep 3: Ingesting sample commit data...');

  const commits = [
    {
      id: 'commit-abc123',
      text: 'Updated Terraform configuration to use new VPC CIDR blocks. Changed security group rules to allow traffic from 10.0.0.0/16.',
      timestamp: new Date('2026-02-15T10:00:00Z').getTime(),
      type: 'commit',
      category: 'terraform',
      commitHash: 'abc123',
      author: 'devops-team'
    },
    {
      id: 'commit-def456',
      text: 'Deployed new Kubernetes ingress controller with TLS termination. Updated cert-manager configuration.',
      timestamp: new Date('2026-02-18T14:30:00Z').getTime(),
      type: 'commit',
      category: 'kubernetes',
      commitHash: 'def456',
      author: 'platform-team'
    },
    {
      id: 'commit-ghi789',
      text: 'Modified AWS IAM roles to grant read-only access to S3 buckets. Removed overly permissive policies.',
      timestamp: new Date('2026-02-20T09:15:00Z').getTime(),
      type: 'commit',
      category: 'infrastructure',
      commitHash: 'ghi789',
      author: 'security-team'
    },
    {
      id: 'commit-jkl012',
      text: 'Updated Railway deployment configuration. Added QDRANT_URL and OPENAI_API_KEY environment variables.',
      timestamp: new Date('2026-02-21T12:00:00Z').getTime(),
      type: 'commit',
      category: 'infrastructure',
      commitHash: 'jkl012',
      author: 'ai-team'
    }
  ];

  for (const commit of commits) {
    const embedding = await embedText(commit.text);
    
    await qdrant.upsert(COLLECTION, {
      wait: true,
      points: [{
        id: hashToUuid(commit.id),
        vector: embedding,
        payload: {
          text: commit.text,
          timestamp: commit.timestamp,
          type: commit.type,
          category: commit.category,
          commitHash: commit.commitHash,
          author: commit.author,
          source: 'git-commit'
        }
      }]
    });
    
    console.log(`✓ Ingested commit ${commit.commitHash} (${commit.category})`);
  }

  console.log('\n✅ Setup complete! The /what-changed endpoint is ready to test.');
}

main().catch(err => {
  console.error('Setup failed:', err);
  process.exit(1);
});
