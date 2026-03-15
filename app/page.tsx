// app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { fetchAllCoins } from '../lib/coingecko';
import CoinGrid from '../components/CoinGrid';

export default function Home() {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadCoins = async () => {
      try {
        setLoading(true);
        const data = await fetchAllCoins(1, 100);
        setCoins(data);
        setError(null);
      } catch (err) {
        
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadCoins();
    const interval = setInterval(loadCoins, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading cryptocurrencies...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Crypto Trading Platform
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track cryptocurrency prices in real-time with AI-powered insights
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Cryptos</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{coins.length}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Gainers (24h)</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {coins.filter((c: any) => c.price_change_percentage_24h > 0).length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Losers (24h)</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {coins.filter((c: any) => c.price_change_percentage_24h < 0).length}
            </p>
          </div>
        </div>

        <CoinGrid coins={coins} />
      </div>
    </main>
  );
}