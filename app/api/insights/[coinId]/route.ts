// app/api/insights/[coinId]/route.ts
import { NextResponse } from 'next/server';

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ coinId: string }> }
) {
  try {
    const { coinId } = await params;
    console.log('=== AI Insights Request ===');
    console.log('Coin ID:', coinId);
    console.log('Ollama URL:', OLLAMA_URL);

    const body = await request.json();
    const { coinData, chartData } = body;

    console.log('Coin Name:', coinData.name);

    // Test Ollama connection first
    console.log('Testing Ollama connection...');
    try {
      const testResponse = await fetch(`${OLLAMA_URL}/api/tags`);
      if (!testResponse.ok) {
        throw new Error(`Ollama not responding. Status: ${testResponse.status}`);
      }
      const models = await testResponse.json();
      console.log('Available models:', models.models?.map((m: any) => m.name) || []);
    } catch (connError: any) {
      console.error('Ollama connection error:', connError.message);
      return NextResponse.json({
        success: false,
        error: 'Ollama is not running. Please start Ollama and try again.',
        details: connError.message,
        help: 'Run "ollama serve" in your terminal'
      }, { status: 503 });
    }

    // Helper function to safely get values with defaults
    const safeValue = (value: any, defaultValue: any = 0) => {
      return value !== null && value !== undefined ? value : defaultValue;
    };

    // Prepare the context with null checks
    const price = safeValue(coinData.market_data?.current_price?.usd, 0);
    const priceChange24h = safeValue(coinData.market_data?.price_change_percentage_24h, 0);
    const marketCap = safeValue(coinData.market_data?.market_cap?.usd, 0);
    const volume24h = safeValue(coinData.market_data?.total_volume?.usd, 0);
    const marketCapRank = safeValue(coinData.market_cap_rank, 'N/A');

    const contextText = `
Cryptocurrency: ${coinData.name} (${coinData.symbol.toUpperCase()})
Current Price: $${price.toLocaleString()}
24h Change: ${priceChange24h.toFixed(2)}%
Market Cap: $${(marketCap / 1e9).toFixed(2)}B
Market Cap Rank: #${marketCapRank}
24h Volume: $${(volume24h / 1e9).toFixed(2)}B
${chartData && chartData.prices && chartData.prices.length > 0 ? `
7-Day Price Change: ${(((chartData.prices[chartData.prices.length - 1][1] - chartData.prices[0][1]) / chartData.prices[0][1]) * 100).toFixed(2)}%` : ''}
`;

    const prompt = `You are a cryptocurrency analyst. Analyze the following data and provide professional insights.

${contextText}

Provide your analysis in THREE sections:

1. MARKET OUTLOOK: Analyze current price trends and potential movements (2-3 sentences)
2. KEY NEWS: Mention important developments or industry trends affecting this coin (2-3 sentences)  
3. RISK ANALYSIS: Identify main risks and concerns (2-3 sentences)

Format as JSON:
{
  "market_outlook": "your analysis",
  "key_news": "your analysis",
  "risk_analysis": "your analysis"
}

Return ONLY the JSON object, no additional text.`;

    console.log('Sending request to Ollama with gemma3:4b...');
    
    // Call Ollama with gemma3:4b model
    const ollamaResponse = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gemma3:4b',
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
          num_predict: 500,
        }
      }),
    });

    if (!ollamaResponse.ok) {
      const errorText = await ollamaResponse.text();
      console.error('Ollama API error:', errorText);
      throw new Error(`Ollama API returned ${ollamaResponse.status}: ${errorText}`);
    }

    const ollamaData = await ollamaResponse.json();
    const responseText = ollamaData.response;

    console.log('Ollama response received');
    console.log('Response length:', responseText.length);
    console.log('First 300 chars:', responseText.substring(0, 300));

    // Parse response
    let insights;
    try {
      // Clean up the response
      let cleaned = responseText
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .replace(/^[^{]*/, '')
        .replace(/[^}]*$/, '')
        .trim();
      
      // Try to find and parse JSON
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        insights = JSON.parse(jsonMatch[0]);
        console.log('✅ Successfully parsed JSON');
        
        // Validate required fields
        if (!insights.market_outlook || !insights.key_news || !insights.risk_analysis) {
          throw new Error('Missing required fields');
        }
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError: any) {
      console.warn('⚠️ JSON parse failed:', parseError.message);
      console.warn('Falling back to simple analysis...');
      
      // Fallback: Create basic insights from market data
      const trend = priceChange24h >= 0 ? 'upward' : 'downward';
      const isStablecoin = coinData.name.toLowerCase().includes('usd') || 
                           coinData.symbol.toLowerCase().includes('usd');
      
      insights = {
        market_outlook: isStablecoin 
          ? `${coinData.name} is a stablecoin designed to maintain a stable value around $1. Current price is $${price.toFixed(4)} with minimal volatility of ${Math.abs(priceChange24h).toFixed(2)}% over 24 hours. Market cap stands at $${(marketCap / 1e9).toFixed(2)}B, ranking #${marketCapRank} in the cryptocurrency market.`
          : `${coinData.name} is currently ranked #${marketCapRank} with a market cap of $${(marketCap / 1e9).toFixed(2)}B. The ${trend} trend of ${Math.abs(priceChange24h).toFixed(2)}% over 24 hours indicates ${priceChange24h >= 0 ? 'positive momentum' : 'selling pressure'}. Trading volume is at $${(volume24h / 1e9).toFixed(2)}B.`,
        
        key_news: isStablecoin
          ? `${coinData.name} operates as a stablecoin in the cryptocurrency ecosystem, providing a stable store of value for traders and DeFi applications. Recent developments in stablecoin regulation and adoption continue to shape the market landscape.`
          : `${coinData.name} continues to be actively traded in the cryptocurrency market. For the most recent news and developments, monitor major cryptocurrency news platforms. Market sentiment and broader crypto trends often influence ${coinData.symbol.toUpperCase()} price movements.`,
        
        risk_analysis: isStablecoin
          ? `Key risks for stablecoins include regulatory scrutiny, reserve transparency, and de-pegging events. While designed for stability, no stablecoin is entirely risk-free. Users should understand the backing mechanism and issuer credibility before holding significant amounts.`
          : `Key risks include cryptocurrency market volatility, regulatory changes, and competitive pressure. The 24-hour price change of ${priceChange24h.toFixed(2)}% demonstrates inherent volatility. Investors should conduct thorough research and only invest funds they can afford to lose.`
      };
    }

    console.log('=== Success ===');
    
    return NextResponse.json({
      success: true,
      insights,
      generated_at: new Date().toISOString(),
      model_used: 'ollama/gemma3:4b'
    });

  } catch (error: any) {
    console.error('=== ERROR ===');
    console.error('Error type:', error.name);
    console.error('Error message:', error.message);
    console.error('Stack:', error.stack);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to generate insights',
      details: error.message,
      help: 'Check console logs. Make sure Ollama is running.'
    }, { status: 500 });
  }
}