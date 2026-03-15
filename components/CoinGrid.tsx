// components/CoinGrid.js
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatPrice, formatLargeNumber, formatPercent } from '@/utils/formatters';

export default function CoinGrid({ coins }: { coins: any[] }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCoins = coins.filter(coin =>
    coin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    coin.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full">
      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search cryptocurrencies..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
        />
      </div>

      {/* Coins Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredCoins.map((coin) => (
          <Link 
            href={`/coin/${coin.id}`} 
            key={coin.id}
            className="block"
          >
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow hover:shadow-lg transition-shadow cursor-pointer border border-gray-200 dark:border-gray-700">
              {/* Coin Header */}
              <div className="flex items-center gap-3 mb-3">
                <img 
                  src={coin.image} 
                  alt={coin.name} 
                  className="w-10 h-10"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {coin.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 uppercase">
                    {coin.symbol}
                  </p>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  #{coin.market_cap_rank}
                </span>
              </div>

              {/* Price */}
              <div className="mb-3">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatPrice(coin.current_price)}
                </p>
              </div>

              {/* Price Change */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-600 dark:text-gray-400">24h</span>
                <span className={`text-sm font-semibold ${
                  coin.price_change_percentage_24h >= 0 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-red-600 dark:text-red-400'
                }`}>
                  {formatPercent(coin.price_change_percentage_24h)}
                </span>
              </div>

              {/* Market Cap */}
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>Market Cap</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {formatLargeNumber(coin.market_cap)}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* No Results */}
      {filteredCoins.length === 0 && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          No cryptocurrencies found matching "{searchQuery}"
        </div>
      )}
    </div>
  );
}