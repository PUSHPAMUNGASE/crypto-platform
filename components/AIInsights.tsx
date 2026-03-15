// components/AIInsights.tsx
'use client';

import { useEffect, useState } from 'react';

interface AIInsightsProps {
  coinId: string;
  coinData: any;
}

interface Insights {
  market_outlook: string;
  key_news: string;
  risk_analysis: string;
}

export default function AIInsights({ coinId, coinData }: AIInsightsProps) {
  const [insights, setInsights] = useState<Insights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateInsights = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch chart data for context
      const chartResponse = await fetch(`/api/coin/${coinId}/chart?days=7`);
      const chartData = chartResponse.ok ? await chartResponse.json() : null;

      // TODO: Fetch vector context from Pinecone if you have it set up
      // const vectorContext = await fetchVectorContext(coinId);

      // Generate insights
      const response = await fetch(`/api/insights/${coinId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          coinData,
          chartData,
          vectorContext: null, // Add your Pinecone context here
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate insights');
      }

      const data = await response.json();
      setInsights(data.insights);
    } catch (err: any) {
      console.error('Error generating insights:', err);
      setError(err.message || 'Failed to generate insights');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="text-3xl">🤖</div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              AI-Powered Insights
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Powered by Claude AI
            </p>
          </div>
        </div>
        
        {!insights && !loading && (
          <button
            onClick={generateInsights}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors"
          >
            Generate Insights
          </button>
        )}
        
        {insights && !loading && (
          <button
            onClick={generateInsights}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 text-sm font-medium transition-colors"
          >
            🔄 Refresh
          </button>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            AI is analyzing {coinData.name}...
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
            This may take 10-15 seconds
          </p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-800 dark:text-red-300">
            ⚠️ {error}
          </p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && !insights && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 text-center">
          <div className="text-4xl mb-3">💡</div>
          <p className="text-blue-800 dark:text-blue-300 mb-2 font-medium">
            Ready to analyze {coinData.name}
          </p>
          <p className="text-sm text-blue-700 dark:text-blue-400">
            Click "Generate Insights" to get AI-powered market analysis, news, and risk assessment
          </p>
        </div>
      )}

      {/* Insights Display */}
      {insights && !loading && (
        <div className="space-y-6">
          {/* Market Outlook */}
          <div className="border-l-4 border-green-500 pl-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">📈</span>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Market Outlook
              </h3>
            </div>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {insights.market_outlook}
            </p>
          </div>

          {/* Key News */}
          <div className="border-l-4 border-blue-500 pl-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">📰</span>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Key News & Developments
              </h3>
            </div>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {insights.key_news}
            </p>
          </div>

          {/* Risk Analysis */}
          <div className="border-l-4 border-red-500 pl-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">⚠️</span>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Risk Analysis
              </h3>
            </div>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {insights.risk_analysis}
            </p>
          </div>

          {/* Disclaimer */}
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mt-6">
            <p className="text-xs text-yellow-800 dark:text-yellow-300">
              ⚠️ <strong>Disclaimer:</strong> This analysis is generated by AI and should not be considered financial advice. 
              Always do your own research and consult with financial professionals before making investment decisions.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}