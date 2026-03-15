// components/NewsSection.tsx
'use client';

import { useState, useEffect } from 'react';
import { fetchCoinNews, NewsItem } from '@/lib/cryptopanic';

interface NewsSectionProps {
  coinSymbol: string;
  coinName: string;
}

export default function NewsSection({ coinSymbol, coinName }: NewsSectionProps) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadNews = async () => {
      try {
        setLoading(true);
        const newsData = await fetchCoinNews(coinSymbol, 10);
        setNews(newsData);
        setError(null);
      } catch (err) {
        setError('Failed to load news');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (coinSymbol) {
      loadNews();
    }
  }, [coinSymbol]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Latest {coinName} News
        </h2>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !news || news.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Latest {coinName} News
        </h2>
        <p className="text-gray-500 dark:text-gray-400">
          {error || 'No recent news available'}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
        Latest {coinName} News
      </h2>
      <div className="space-y-4">
      {news.map((item: NewsItem) => (
  <a
    key={item.id}
    href={item.url}
    target="_blank"
    rel="noopener noreferrer"
    className="block p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
  >
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1 hover:text-blue-600 dark:hover:text-blue-400">
          {item.title}
        </h3>

        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
          <span>{item.domain || 'News'}</span>
          <span>•</span>
          <span>{formatDate(item.published_at)}</span>

          {item.votes && item.votes.positive > 0 && (
            <>
              <span>•</span>
              <span className="text-green-600 dark:text-green-400">
                👍 {item.votes.positive}
              </span>
            </>
          )}
        </div>
      </div>

      <svg
        className="w-5 h-5 text-gray-400 flex-shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
        />
      </svg>
    </div>
  </a>
))}

      </div>
    </div>
  );
}