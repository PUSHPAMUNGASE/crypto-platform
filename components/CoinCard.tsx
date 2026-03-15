// components/CoinCard.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatPrice, formatPercent, formatLargeNumber } from '@/utils/formatters';

interface CoinCardProps {
  coin: {
    id: string;
    name: string;
    symbol: string;
    image: string;
    current_price: number;
    price_change_percentage_24h: number;
    market_cap: number;
    market_cap_rank: number;
  };
}

export default function CoinCard({ coin }: CoinCardProps) {
  const [inWatchlist, setInWatchlist] = useState(false);

  useEffect(() => {
    checkWatchlist();
    
    // Listen for watchlist updates
    const handleUpdate = () => checkWatchlist();
    window.addEventListener('watchlist-updated', handleUpdate);
    
    return () => {
      window.removeEventListener('watchlist-updated', handleUpdate);
    };
  }, [coin.id]);

  const checkWatchlist = () => {
    const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    setInWatchlist(watchlist.includes(coin.id));
  };

  const toggleWatchlist = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation();
    
    const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    if (inWatchlist) {
      const updated = watchlist.filter((id: string) => id !== coin.id);
      localStorage.setItem('watchlist', JSON.stringify(updated));
      setInWatchlist(false);
    } else {
      watchlist.push(coin.id);
      localStorage.setItem('watchlist', JSON.stringify(watchlist));
      setInWatchlist(true);
    }
    
    // Dispatch event to update header
    window.dispatchEvent(new Event('watchlist-updated'));
  };

  return (
    <Link href={`/coin/${coin.id}`}>
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow hover:shadow-lg transition-all hover:scale-[1.02] relative cursor-pointer">
        {/* Watchlist Star */}
        <button
          onClick={toggleWatchlist}
          className="absolute top-4 right-4 z-10 transition-transform hover:scale-110"
          title={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          {inWatchlist ? (
            <svg 
              className="w-6 h-6 text-yellow-500" 
              fill="currentColor" 
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ) : (
            <svg 
              className="w-6 h-6 text-gray-400 hover:text-yellow-500" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" 
              />
            </svg>
          )}
        </button>

        {/* Coin Info */}
        <div className="flex items-center gap-4 mb-4">
          <img 
            src={coin.image} 
            alt={coin.name} 
            className="w-12 h-12"
          />
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">
              {coin.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 uppercase">
              {coin.symbol}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-500 dark:text-gray-400">Rank</span>
            <p className="text-sm font-bold text-gray-900 dark:text-white">
              #{coin.market_cap_rank}
            </p>
          </div>
        </div>

        {/* Price */}
        <div className="mb-3">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatPrice(coin.current_price)}
          </p>
          <p className={`text-sm font-semibold ${
            coin.price_change_percentage_24h >= 0 
              ? 'text-green-600 dark:text-green-400' 
              : 'text-red-600 dark:text-red-400'
          }`}>
            {formatPercent(coin.price_change_percentage_24h)} (24h)
          </p>
        </div>

        {/* Market Cap */}
        <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Market Cap</p>
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            {formatLargeNumber(coin.market_cap)}
          </p>
        </div>
      </div>
    </Link>
  );
}