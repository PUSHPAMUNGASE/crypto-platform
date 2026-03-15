// // app/api/reset-pinecone/route.ts
// // app/api/reset-pinecone/route.ts
// import { NextResponse } from 'next/server';
// import { pinecone } from '@/lib/pinecone';
// import { initializePineconeIndex } from '@/lib/pinecone';

// const indexName = process.env.PINECONE_INDEX_NAME || 'crypto-news';

// export async function GET() {  // ← Changed from POST to GET
//   try {
//     console.log('🗑️ Deleting old index...');
    
//     const indexes = await pinecone.listIndexes();
//     const indexExists = indexes.indexes?.some(index => index.name === indexName);
    
//     if (indexExists) {
//       await pinecone.deleteIndex(indexName);
//       console.log('✅ Old index deleted');
//       await new Promise(resolve => setTimeout(resolve, 3000));
//     }
    
//     console.log('🔄 Creating new index with correct dimensions...');
//     await initializePineconeIndex();
    
//     return NextResponse.json({
//       success: true,
//       message: 'Index reset successfully with 384 dimensions'
//     });
//   } catch (error: any) {
//     console.error('❌ Error resetting index:', error);
//     return NextResponse.json({
//       success: false,
//       message: error.message
//     }, { status: 500 });
//   }
// }





// app/api/reset-pinecone/route.ts
import { NextResponse } from 'next/server';
import { pinecone } from '@/lib/pinecone';
import { initializePineconeIndex } from '@/lib/pinecone';

const indexName = process.env.PINECONE_INDEX_NAME || 'crypto-news';

export async function GET() {
  try {
    console.log('🗑️ Deleting old index...');
    
    const indexes = await pinecone.listIndexes();
    const indexExists = indexes.indexes?.some(index => index.name === indexName);
    
    if (indexExists) {
      await pinecone.deleteIndex(indexName);
      console.log('✅ Old index deleted');
      // Wait for deletion to complete
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
    
    console.log('🔄 Creating new index with 768 dimensions for nomic-embed-text...');
    await initializePineconeIndex();
    
    return NextResponse.json({
      success: true,
      message: 'Index reset successfully with 768 dimensions (compatible with nomic-embed-text)'
    });
  } catch (error: any) {
    console.error('❌ Error resetting index:', error);
    return NextResponse.json({
      success: false,
      message: error.message
    }, { status: 500 });
  }
}