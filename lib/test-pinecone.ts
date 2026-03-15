// lib/test-pinecone.ts
import { initializePineconeIndex } from './pinecone';

export async function testPineconeConnection() {
  try {
    console.log('🧪 Testing Pinecone connection...');
    
    const index = await initializePineconeIndex();
    
    console.log('✅ Pinecone connected successfully!');
    console.log('Index name:', index.namespace);
    
    // Get index stats
    const stats = await index.describeIndexStats();
    console.log('Index stats:', stats);
    
    return true;
  } catch (error) {
    console.error('❌ Pinecone connection failed:', error);
    return false;
  }
}