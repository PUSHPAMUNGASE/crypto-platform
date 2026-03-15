// lib/pinecone.ts
import { Pinecone } from '@pinecone-database/pinecone';

const apiKey = process.env.PINECONE_API_KEY;
const indexName = process.env.PINECONE_INDEX_NAME || 'crypto-news';

if (!apiKey) {
  throw new Error('PINECONE_API_KEY is not set');
}

// Initialize Pinecone client
export const pinecone = new Pinecone({
  apiKey: apiKey
});

// Function to initialize index (create if doesn't exist)
export async function initializePineconeIndex() {
  try {
    // Check if index exists
    const indexes = await pinecone.listIndexes();
    const indexExists = indexes.indexes?.some(index => index.name === indexName);

    if (!indexExists) {
      console.log(`Creating Pinecone index: ${indexName}`);
      
      // Create index with 1536 dimensions (for text-embedding-ada-002)
      await pinecone.createIndex({
        name: indexName,
        dimension: 384,  // ← Updated for all-MiniLM-L6-v2
        metric: 'cosine',
        spec: {
          serverless: {
            cloud: 'aws',
            region: 'us-east-1'
          }
        }
      });

      console.log('✅ Index created successfully!');
      
      // Wait for index to be ready
      await new Promise(resolve => setTimeout(resolve, 10000));
    } else {
      console.log(`✅ Index ${indexName} already exists`);
    }

    return pinecone.index(indexName);
  } catch (error) {
    console.error('❌ Error initializing Pinecone index:', error);
    throw error;
  }
}

// Get index
export async function getPineconeIndex() {
  return pinecone.index(indexName);
}