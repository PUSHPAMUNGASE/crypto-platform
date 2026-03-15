// lib/embeddings.ts
import { pipeline } from '@xenova/transformers';

let embeddingPipeline: any = null;

// Initialize the embedding model (only once)
async function getEmbeddingPipeline() {
  if (!embeddingPipeline) {
    console.log('📥 Loading embedding model (first time only, ~100MB)...');
    // Using a small, efficient model for embeddings
    embeddingPipeline = await pipeline(
      'feature-extraction',
      'Xenova/all-MiniLM-L6-v2'
    );
    console.log('✅ Embedding model loaded!');
  }
  return embeddingPipeline;
}

// Generate embeddings for text
export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const pipeline = await getEmbeddingPipeline();
    
    // Generate embedding
    const output = await pipeline(text, {
      pooling: 'mean',
      normalize: true
    });
    
    // Convert to array of numbers
    const embedding = Array.from(output.data);
    
    return embedding as number[];
  } catch (error) {
    console.error('Error generating embedding:', error);
    throw error;
  }
}

// Generate embeddings for multiple texts
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const embeddings: number[][] = [];
  
  for (const text of texts) {
    const embedding = await generateEmbedding(text);
    embeddings.push(embedding);
  }
  
  return embeddings;
}

// Get embedding dimension (384 for all-MiniLM-L6-v2)
export function getEmbeddingDimension(): number {
  return 384;
}