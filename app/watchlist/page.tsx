// // app/watchlist/page.tsx
// 'use client';

// import { useEffect, useState } from 'react';
// import { fetchAllCoins } from '@/lib/coingecko';
// import { formatPrice, formatPercent } from '@/utils/formatters';
// import Link from 'next/link';

// export default function WatchlistPage() {
//   const [watchlist, setWatchlist] = useState<string[]>([]);
//   const [coins, setCoins] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     loadWatchlist();
//   }, []);

//   const loadWatchlist = async () => {
//     try {
//       setLoading(true);
//       // Get watchlist from localStorage
//       const savedWatchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
//       setWatchlist(savedWatchlist);

//       if (savedWatchlist.length === 0) {
//         setLoading(false);
//         return;
//       }

//       // Fetch all coins and filter by watchlist
//       const allCoins = await fetchAllCoins(1, 250); // Fetch more coins to ensure we get all watchlisted ones
//       const watchlistedCoins = allCoins.filter((coin: any) => 
//         savedWatchlist.includes(coin.id)
//       );
//       setCoins(watchlistedCoins);
//     } catch (error) {
//       console.error('Error loading watchlist:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const removeFromWatchlist = (coinId: string) => {
//     const updated = watchlist.filter(id => id !== coinId);
//     localStorage.setItem('watchlist', JSON.stringify(updated));
//     setWatchlist(updated);
//     setCoins(coins.filter(coin => coin.id !== coinId));
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
//           <p className="text-gray-600 dark:text-gray-400">Loading your watchlist...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         {/* Header */}
//         <div className="mb-8">
//           <Link 
//             href="/"
//             className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
//           >
//             ← Back to Home
//           </Link>
//           <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
//             My Watchlist
//           </h1>
//           <p className="text-gray-600 dark:text-gray-400 mt-2">
//             {watchlist.length} {watchlist.length === 1 ? 'coin' : 'coins'} in your watchlist
//           </p>
//         </div>

//         {/* Empty State */}
//         {watchlist.length === 0 && (
//           <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center shadow">
//             <div className="text-6xl mb-4">⭐</div>
//             <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
//               Your watchlist is empty
//             </h2>
//             <p className="text-gray-600 dark:text-gray-400 mb-6">
//               Start adding coins to track your favorite cryptocurrencies
//             </p>
//             <Link 
//               href="/"
//               className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
//             >
//               Browse Coins
//             </Link>
//           </div>
//         )}

//         {/* Watchlist Grid */}
//         {watchlist.length > 0 && (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {coins.map((coin) => (
//               <div
//                 key={coin.id}
//                 className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow hover:shadow-lg transition-shadow relative"
//               >
//                 {/* Remove Button */}
//                 <button
//                   onClick={() => removeFromWatchlist(coin.id)}
//                   className="absolute top-4 right-4 text-yellow-500 hover:text-gray-400 transition-colors"
//                   title="Remove from watchlist"
//                 >
//                   <svg 
//                     className="w-6 h-6" 
//                     fill="currentColor" 
//                     viewBox="0 0 20 20"
//                   >
//                     <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
//                   </svg>
//                 </button>

//                 <Link href={`/coin/${coin.id}`} className="block">
//                   {/* Coin Header */}
//                   <div className="flex items-center gap-3 mb-4">
//                     <img 
//                       src={coin.image} 
//                       alt={coin.name} 
//                       className="w-12 h-12"
//                     />
//                     <div>
//                       <h3 className="text-lg font-bold text-gray-900 dark:text-white">
//                         {coin.name}
//                       </h3>
//                       <p className="text-sm text-gray-500 dark:text-gray-400 uppercase">
//                         {coin.symbol}
//                       </p>
//                     </div>
//                   </div>

//                   {/* Price Info */}
//                   <div className="space-y-2">
//                     <div>
//                       <p className="text-2xl font-bold text-gray-900 dark:text-white">
//                         {formatPrice(coin.current_price)}
//                       </p>
//                       <p className={`text-sm font-semibold ${
//                         coin.price_change_percentage_24h >= 0 
//                           ? 'text-green-600 dark:text-green-400' 
//                           : 'text-red-600 dark:text-red-400'
//                       }`}>
//                         {formatPercent(coin.price_change_percentage_24h)} (24h)
//                       </p>
//                     </div>

//                     {/* Additional Stats */}
//                     <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
//                       <div className="flex justify-between text-sm mb-1">
//                         <span className="text-gray-600 dark:text-gray-400">Rank</span>
//                         <span className="font-semibold text-gray-900 dark:text-white">
//                           #{coin.market_cap_rank}
//                         </span>
//                       </div>
//                       <div className="flex justify-between text-sm">
//                         <span className="text-gray-600 dark:text-gray-400">Market Cap</span>
//                         <span className="font-semibold text-gray-900 dark:text-white">
//                           ${(coin.market_cap / 1e9).toFixed(2)}B
//                         </span>
//                       </div>
//                     </div>
//                   </div>
//                 </Link>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </main>
//   );
// }






// app/watchlist/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { formatPrice, formatPercent } from '@/utils/formatters';
import Link from 'next/link';

interface CoinData {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  market_cap_rank: number;
}

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [coins, setCoins] = useState<CoinData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWatchlist();
  }, []);

  const loadWatchlist = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get watchlist from localStorage
      const savedWatchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
      setWatchlist(savedWatchlist);

      if (savedWatchlist.length === 0) {
        setLoading(false);
        return;
      }

      // Fetch each coin individually
      const coinPromises = savedWatchlist.map(async (coinId: string) => {
        try {
          const response = await fetch(`/api/coin/${coinId}`);
          if (!response.ok) {
            console.error(`Failed to fetch ${coinId}`);
            return null;
          }
          const data = await response.json();
          
          // Transform the detailed coin data to match the card format
          return {
            id: data.id,
            name: data.name,
            symbol: data.symbol,
            image: data.image?.large || data.image?.small || '',
            current_price: data.market_data?.current_price?.usd || 0,
            price_change_percentage_24h: data.market_data?.price_change_percentage_24h || 0,
            market_cap: data.market_data?.market_cap?.usd || 0,
            market_cap_rank: data.market_cap_rank || 0,
          };
        } catch (err) {
          console.error(`Error fetching ${coinId}:`, err);
          return null;
        }
      });

      const coinData = await Promise.all(coinPromises);
      const validCoins = coinData.filter((coin): coin is CoinData => coin !== null);
      setCoins(validCoins);
      
    } catch (error) {
      console.error('Error loading watchlist:', error);
      setError('Failed to load watchlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWatchlist = (coinId: string) => {
    const updated = watchlist.filter(id => id !== coinId);
    localStorage.setItem('watchlist', JSON.stringify(updated));
    setWatchlist(updated);
    setCoins(coins.filter(coin => coin.id !== coinId));
    
    // Dispatch event to update header
    window.dispatchEvent(new Event('watchlist-updated'));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your watchlist...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <button
            onClick={loadWatchlist}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/"
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            ← Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            My Watchlist
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {watchlist.length} {watchlist.length === 1 ? 'coin' : 'coins'} in your watchlist
          </p>
        </div>

        {/* Empty State */}
        {watchlist.length === 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center shadow">
            <div className="text-6xl mb-4">⭐</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Your watchlist is empty
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Start adding coins to track your favorite cryptocurrencies
            </p>
            <Link 
              href="/"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
            >
              Browse Coins
            </Link>
          </div>
        )}

        {/* Watchlist Grid */}
        {watchlist.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coins.map((coin) => (
              <div
                key={coin.id}
                className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow hover:shadow-lg transition-shadow relative"
              >
                {/* Remove Button */}
                <button
                  onClick={() => removeFromWatchlist(coin.id)}
                  className="absolute top-4 right-4 text-yellow-500 hover:text-gray-400 transition-colors"
                  title="Remove from watchlist"
                >
                  <svg 
                    className="w-6 h-6" 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </button>

                <Link href={`/coin/${coin.id}`} className="block">
                  {/* Coin Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <img 
                      src={coin.image} 
                      alt={coin.name} 
                      className="w-12 h-12"
                    />
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        {coin.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 uppercase">
                        {coin.symbol}
                      </p>
                    </div>
                  </div>

                  {/* Price Info */}
                  <div className="space-y-2">
                    <div>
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

                    {/* Additional Stats */}
                    <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Rank</span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          #{coin.market_cap_rank}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Market Cap</span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          ${(coin.market_cap / 1e9).toFixed(2)}B
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}