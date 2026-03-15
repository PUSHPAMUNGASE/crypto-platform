// app/api/test-pinecone/route.ts
import { NextResponse } from 'next/server';
import { testPineconeConnection } from '@/lib/test-pinecone';

export async function GET() {
  try {
    console.log('Starting Pinecone connection test...');
    
    const result = await testPineconeConnection();
    
    if (result) {
      return NextResponse.json({
        success: true,
        message: 'Pinecone connected successfully!'
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'Pinecone connection failed'
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Test endpoint error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Unknown error'
    }, { status: 500 });
  }
}