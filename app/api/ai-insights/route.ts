// app/api/ai-insights/route.ts
import { NextResponse } from 'next/server';
import { initializePineconeIndex  } from '@/lib/pinecone';
import { generateEmbedding } from '@/lib/embeddings';
import axios from 'axios';

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

export async function POST(request: Request) {
  try {
    const { question, coinSymbol, coinName } = await request.json();

    console.log(`💬 Question about ${coinName}:`, question);

    // Step 1: Generate embedding for the question
    console.log('🔢 Generating embedding...');
    const questionEmbedding = await generateEmbedding(question);

    // Step 2: Search Pinecone for relevant news
    console.log('🔍 Searching for relevant news...');
   const index = await initializePineconeIndex();
    console.log('Index:', index);
    
    const searchResults = await index.query({
      vector: questionEmbedding,
      topK: 5,
      filter: { coinSymbol: coinSymbol.toUpperCase() },
      includeMetadata: true
    });

    // Step 3: Extract news context
    const newsContext = searchResults.matches
      ?.map((match: any) => match.metadata?.text || '')
      .filter((text: string) => text.length > 0)
      .join('\n\n');

    console.log(`📰 Found ${searchResults.matches?.length || 0} relevant news items`);

    // Step 4: Create prompt for Ollama
    const prompt = `You are a cryptocurrency investment advisor. Answer the user's question about ${coinName} based on the following recent news and market context.

Recent News:
${newsContext || 'No recent news available.'}

User Question: ${question}

Provide a helpful, concise answer (2-3 paragraphs max). Be honest if there isn't enough information.`;

    // Step 5: Call Ollama
    console.log('🤖 Calling Ollama...');
    const ollamaResponse = await axios.post(`${OLLAMA_URL}/api/generate`, {
      model: 'gemma3:4b',
      prompt: prompt,
      stream: false
    });

    const answer = ollamaResponse.data.response;

    console.log('✅ Answer generated');

    return NextResponse.json({
      success: true,
      answer: answer,
      newsCount: searchResults.matches?.length || 0
    });

  } catch (error: any) {
    console.error('❌ Error generating AI insights:', error.message);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}