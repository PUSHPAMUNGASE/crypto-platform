// app/api/coin/[id]/chart/route.ts
import { NextResponse } from 'next/server';
import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_COINGECKO_API_URL || 'https://api.coingecko.com/api/v3';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const days = searchParams.get('days') || '7';

    console.log(`Fetching chart data for ${id}, days: ${days}`);

    // Build request params
    const requestParams: any = {
      vs_currency: 'usd',
      days: days,
    };

    // Don't specify interval - let CoinGecko automatically decide based on days
    // For days=1, it will automatically give hourly data
    // For days>1, it will automatically give daily data

    const response = await axios.get(`${BASE_URL}/coins/${id}/market_chart`, {
      params: requestParams,
      headers: {
        'Accept': 'application/json',
      }
    });

    console.log(`Successfully fetched chart data for ${id}, days: ${days}`);
    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error('Error fetching chart data:', error.message);
    console.error('Error details:', error.response?.data);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch chart data',
        details: error.response?.data || error.message 
      },
      { status: error.response?.status || 500 }
    );
  }
}