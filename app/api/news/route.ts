// app/api/news/route.ts
import { NextResponse } from 'next/server';
import axios from 'axios';

const BASE_URL = 'https://cryptopanic.com/api/v1';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const coinSymbol = searchParams.get('currency');
  const limit = searchParams.get('limit') || '10';

  const API_KEY = process.env.NEXT_PUBLIC_CRYPTOPANIC_API_KEY;

  console.log('=== NEWS API ROUTE DEBUG ===');
  console.log('Currency:', coinSymbol);
  console.log('API Key exists?', !!API_KEY);

  if (!API_KEY) {
    console.error('❌ CryptoPanic API key is missing!');
    return NextResponse.json(
      { error: 'API key not configured' },
      { status: 500 }
    );
  }

  try {
    // For free tier, we might not be able to filter by currency
    // Let's try getting general news first
    const params: any = {
      auth_token: API_KEY,
      public: true
    };

    // Only add currencies filter if the coin symbol is popular
    // Free tier might only support major coins
    const majorCoins = ['BTC', 'ETH', 'BNB', 'SOL', 'ADA', 'XRP', 'DOGE', 'MATIC', 'DOT', 'AVAX'];
    if (coinSymbol && majorCoins.includes(coinSymbol.toUpperCase())) {
      params.currencies = coinSymbol.toUpperCase();
    }

    console.log('📡 Making request with params:', params);

    const response = await axios.get(`${BASE_URL}/posts/`, { params });

    console.log('✅ Response received, results count:', response.data.results?.length);

    // Filter results by coin symbol if we couldn't use the API filter
    let results = response.data.results || [];
    
    if (coinSymbol && !params.currencies) {
      // Client-side filtering if API doesn't support it
      results = results.filter((item: any) => 
        item.currencies?.some((curr: any) => 
          curr.code.toUpperCase() === coinSymbol.toUpperCase()
        )
      );
    }

    results = results.slice(0, parseInt(limit));
    
    return NextResponse.json(results);
  } catch (error: any) {
    console.error('❌ Error fetching news:');
    console.error('Status:', error.response?.status);
    console.error('Data:', error.response?.data);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch news', 
        details: error.response?.data || error.message,
        status: error.response?.status
      },
      { status: 500 }
    );
  }
}