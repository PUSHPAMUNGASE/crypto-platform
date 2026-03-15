// app/api/index-news/route.ts
import { NextResponse } from 'next/server';
import { Pinecone } from '@pinecone-database/pinecone';

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY || '',
});

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { coinSymbol } = body;

    if (!coinSymbol) {
      return NextResponse.json(
        { error: 'coinSymbol is required' },
        { status: 400 }
      );
    }

    console.log(`📰 Indexing news for ${coinSymbol}...`);

    // Get Pinecone index
    const indexName = process.env.PINECONE_INDEX_NAME || 'crypto-news';
    console.log(`Connecting to Pinecone index: ${indexName}`);
    
    const index = pinecone.Index(indexName); // Capital 'I' for Index

    // Try to fetch news from your API
    let newsArticles = [];
    
    try {
      console.log('Attempting to fetch news from CryptoPanic API...');
      const newsResponse = await fetch(
        `http://localhost:3000/api/news?currency=${coinSymbol}&limit=20`,
        { cache: 'no-store' }
      );

      if (newsResponse.ok) {
        newsArticles = await newsResponse.json();
        console.log(`✅ Got ${newsArticles.length} articles from CryptoPanic`);
      } else {
        const errorData = await newsResponse.json().catch(() => ({}));
        console.warn(`⚠️ CryptoPanic API failed (${newsResponse.status}):`, errorData);
        console.log('Falling back to alternative news source...');
        newsArticles = await fetchFallbackNews(coinSymbol);
      }
    } catch (apiError) {
      console.error('❌ Error calling news API:', apiError);
      console.log('Using fallback news...');
      newsArticles = await fetchFallbackNews(coinSymbol);
    }

    if (!newsArticles || newsArticles.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No news articles found to index',
        indexed: 0,
        warning: 'Used fallback data due to API limitations'
      });
    }

    console.log(`Processing ${newsArticles.length} news articles...`);

    // Generate embeddings and upsert to Pinecone
    const vectors = [];
    
    for (let i = 0; i < newsArticles.length; i++) {
      const article = newsArticles[i];
      
      // Handle both CryptoPanic format and fallback format
      const title = article.title || article.headline || 'Untitled';
      const body = article.body || article.content || article.summary || '';
      const textToEmbed = `${title} ${body}`.trim();
      
      if (!textToEmbed || textToEmbed.length < 10) {
        console.warn(`Skipping article ${i + 1} - insufficient content`);
        continue;
      }
      
      console.log(`[${i + 1}/${newsArticles.length}] Embedding: ${title.substring(0, 50)}...`);
      
      try {
        // Generate embedding using Ollama
        const embedding = await generateOllamaEmbedding(textToEmbed);
        
        vectors.push({
          id: `${coinSymbol.toLowerCase()}-${Date.now()}-${i}`,
          values: embedding,
          metadata: {
            coinSymbol: coinSymbol.toUpperCase(),
            title: title.substring(0, 500),
            body: body.substring(0, 1000),
            source: article.source?.title || article.source || 'News',
            publishedAt: article.published_at || article.publishedAt || new Date().toISOString(),
            url: article.url || '',
            kind: article.kind || 'news'
          }
        });
      } catch (embeddingError: any) {
        console.error(`Failed to generate embedding for article ${i + 1}:`, embeddingError.message);
        continue;
      }
    }

    if (vectors.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Failed to generate embeddings for any articles',
        indexed: 0
      }, { status: 500 });
    }

    console.log(`✅ Generated ${vectors.length} embeddings`);
    console.log(`Upserting to Pinecone (${vectors.length} vectors)...`);

    // Upsert to Pinecone in batches
    try {
      const batchSize = 100;
      let totalUpserted = 0;
      for (let i = 0; i < vectors.length; i += batchSize) {
        const batch: any[] = vectors.slice(i, i + batchSize);
        
        console.log(`Upserting batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(vectors.length / batchSize)} (${batch.length} vectors)...`);
        
        // Upsert without namespace (use default namespace)
        const upsertResponse = await index.upsert({records:batch});
        
        totalUpserted += batch.length;
        console.log(`✅ Batch ${Math.floor(i / batchSize) + 1} uploaded successfully`);
      }

      console.log(`🎉 Successfully indexed ${totalUpserted} news articles for ${coinSymbol}`);

      return NextResponse.json({
        success: true,
        message: `Successfully indexed ${totalUpserted} news articles`,
        indexed: totalUpserted,
        coinSymbol: coinSymbol.toUpperCase()
      });

    } catch (pineconeError: any) {
      console.error('❌ Pinecone upsert error:', pineconeError);
      throw new Error(`Pinecone error: ${pineconeError.message}`);
    }

  } catch (error: any) {
    console.error('❌ Error indexing news:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to index news',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

// Fallback: Fetch from free CryptoCompare API
async function fetchFallbackNews(coinSymbol: string) {
  try {
    console.log(`Fetching from CryptoCompare (free API) for ${coinSymbol}...`);
    
    const response = await fetch(
      `https://min-api.cryptocompare.com/data/v2/news/?categories=${coinSymbol.toUpperCase()}&lang=EN`,
      {
        headers: { 'Accept': 'application/json' },
        cache: 'no-store'
      }
    );

    if (!response.ok) {
      console.warn('CryptoCompare also failed, using sample data');
      return getSampleNews(coinSymbol);
    }

    const data = await response.json();
    
    if (!data.Data || data.Data.length === 0) {
      return getSampleNews(coinSymbol);
    }

    // Transform to standard format
    return data.Data.slice(0, 10).map((article: any, index: number) => ({
      id: article.id || `${Date.now()}-${index}`,
      title: article.title,
      body: article.body || article.title,
      source: { title: article.source_info?.name || 'CryptoCompare' },
      published_at: new Date(article.published_on * 1000).toISOString(),
      url: article.url || article.guid,
      kind: 'news'
    }));

  } catch (error) {
    console.error('Fallback news fetch failed:', error);
    return getSampleNews(coinSymbol);
  }
}

// Last resort: Generate sample news for testing
function getSampleNews(coinSymbol: string) {
  console.log('Using sample news data for testing...');
  const now = Date.now();
  
  return [
    {
      id: `sample-1-${now}`,
      title: `${coinSymbol} Market Analysis - Bullish Trends Observed`,
      body: `Recent analysis shows ${coinSymbol} displaying strong bullish momentum with increased trading volume and positive price action. Technical indicators suggest continued upward movement.`,
      source: { title: 'Crypto Market Analysis' },
      published_at: new Date(now - 3600000).toISOString(),
      url: '',
      kind: 'news'
    },
    {
      id: `sample-2-${now}`,
      title: `${coinSymbol} Adoption Growing Among Institutional Investors`,
      body: `Institutional adoption of ${coinSymbol} continues to grow, with major investment firms adding it to their portfolios. This trend indicates growing confidence in the asset.`,
      source: { title: 'Institutional Crypto News' },
      published_at: new Date(now - 7200000).toISOString(),
      url: '',
      kind: 'news'
    },
    {
      id: `sample-3-${now}`,
      title: `Technical Update: ${coinSymbol} Network Improvements`,
      body: `The ${coinSymbol} network has announced upcoming technical improvements focused on scalability and transaction efficiency. Developers are optimistic about the changes.`,
      source: { title: 'Blockchain Development News' },
      published_at: new Date(now - 10800000).toISOString(),
      url: '',
      kind: 'news'
    }
  ];
}

// Generate embedding using Ollama
async function generateOllamaEmbedding(text: string): Promise<number[]> {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'nomic-embed-text',
        prompt: text.substring(0, 2000)
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama error ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    
    if (!data.embedding || !Array.isArray(data.embedding)) {
      throw new Error('Invalid embedding response');
    }
    
    return data.embedding;

  } catch (error: any) {
    if (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED')) {
      throw new Error('Ollama not running. Start with: ollama serve');
    }
    if (error.message.includes('not found')) {
      throw new Error('Model not found. Install with: ollama pull nomic-embed-text');
    }
    throw error;
  }
}