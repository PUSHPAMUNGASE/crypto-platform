// components/Header.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Header() {
  const pathname = usePathname();
  const [watchlistCount, setWatchlistCount] = useState(0);

  useEffect(() => {
    // Update watchlist count
    const updateCount = () => {
      const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
      setWatchlistCount(watchlist.length);
    };

    updateCount();

    // Listen for storage changes
    window.addEventListener('storage', updateCount);
    // Custom event for same-window updates
    window.addEventListener('watchlist-updated', updateCount);

    return () => {
      window.removeEventListener('storage', updateCount);
      window.removeEventListener('watchlist-updated', updateCount);
    };
  }, []);

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="text-2xl">₿</div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              Crypto Trading Platform
            </span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-6">
            <Link
              href="/"
              className={`font-medium transition-colors ${
                pathname === '/'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Market
            </Link>
            
            <Link
              href="/watchlist"
              className={`font-medium transition-colors flex items-center gap-2 ${
                pathname === '/watchlist'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <span>Watchlist</span>
              {watchlistCount > 0 && (
                <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                  {watchlistCount}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}