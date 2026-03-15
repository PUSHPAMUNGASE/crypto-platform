// // app/coin/[id]/page.tsx
// 'use client';

// import { useEffect, useState } from 'react';
// import { useParams } from 'next/navigation';
// import { fetchCoinData } from '@/lib/coingecko';
// import { formatPrice, formatLargeNumber, formatPercent } from '@/utils/formatters';
// import Link from 'next/link';
// import CoinChart from '../../../components/coinCharts';

// export default function CoinPage() {
//   const params = useParams();
//   const coinId = params.id as any;
  
//   const [coin, setCoin] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     const loadCoinData = async () => {
//       try {
//         setLoading(true);
//         const data = await fetchCoinData(coinId);
//         setCoin(data);
//         setError(null);
//       } catch (err) {
//         setError('Failed to load coin data');
//         console.error(err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (coinId) {
//       loadCoinData();
//     }
//   }, [coinId]);

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
//           <p className="text-gray-600 dark:text-gray-400">Loading coin data...</p>
//         </div>
//       </div>
//     );
//   }

//   if (error || !coin) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
//         <div className="text-center">
//           <p className="text-red-600 dark:text-red-400 mb-4">{error || 'Coin not found'}</p>
//           <Link 
//             href="/"
//             className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//           >
//             Back to Home
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         {/* Back Button */}
//         <Link 
//           href="/"
//           className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6"
//         >
//           ← Back to Home
//         </Link>

//         {/* Coin Header */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow mb-6">
//           <div className="flex items-center gap-4 mb-6">
//             <img 
//               src={coin.image?.large} 
//               alt={coin.name} 
//               className="w-16 h-16"
//             />
//             <div>
//               <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
//                 {coin.name}
//               </h1>
//               <p className="text-gray-600 dark:text-gray-400 uppercase">
//                 {coin.symbol}
//               </p>
//             </div>
//             <div className="ml-auto text-right">
//               <p className="text-sm text-gray-600 dark:text-gray-400">Rank</p>
//               <p className="text-2xl font-bold text-gray-900 dark:text-white">
//                 #{coin.market_cap_rank}
//               </p>
//             </div>
//           </div>

//           {/* Price Info */}
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//             <div>
//               <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Current Price</p>
//               <p className="text-3xl font-bold text-gray-900 dark:text-white">
//                 {formatPrice(coin.market_data?.current_price?.usd)}
//               </p>
//               <p className={`text-sm font-semibold mt-1 ${
//                 coin.market_data?.price_change_percentage_24h >= 0 
//                   ? 'text-green-600 dark:text-green-400' 
//                   : 'text-red-600 dark:text-red-400'
//               }`}>
//                 {formatPercent(coin.market_data?.price_change_percentage_24h)} (24h)
//               </p>
//             </div>

//             <div>
//               <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Market Cap</p>
//               <p className="text-2xl font-bold text-gray-900 dark:text-white">
//                 {formatLargeNumber(coin.market_data?.market_cap?.usd)}
//               </p>
//             </div>

//             <div>
//               <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">24h Volume</p>
//               <p className="text-2xl font-bold text-gray-900 dark:text-white">
//                 {formatLargeNumber(coin.market_data?.total_volume?.usd)}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Price Stats */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow mb-6">
//           <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
//             Price Statistics
//           </h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div className="flex justify-between">
//               <span className="text-gray-600 dark:text-gray-400">24h High</span>
//               <span className="font-semibold text-gray-900 dark:text-white">
//                 {formatPrice(coin.market_data?.high_24h?.usd)}
//               </span>
//             </div>
//             <div className="flex justify-between">
//               <span className="text-gray-600 dark:text-gray-400">24h Low</span>
//               <span className="font-semibold text-gray-900 dark:text-white">
//                 {formatPrice(coin.market_data?.low_24h?.usd)}
//               </span>
//             </div>
//             <div className="flex justify-between">
//               <span className="text-gray-600 dark:text-gray-400">All-Time High</span>
//               <span className="font-semibold text-gray-900 dark:text-white">
//                 {formatPrice(coin.market_data?.ath?.usd)}
//               </span>
//             </div>
//             <div className="flex justify-between">
//               <span className="text-gray-600 dark:text-gray-400">All-Time Low</span>
//               <span className="font-semibold text-gray-900 dark:text-white">
//                 {formatPrice(coin.market_data?.atl?.usd)}
//               </span>
//             </div>
//             <div className="flex justify-between">
//               <span className="text-gray-600 dark:text-gray-400">Circulating Supply</span>
//               <span className="font-semibold text-gray-900 dark:text-white">
//                 {coin.market_data?.circulating_supply?.toLocaleString()}
//               </span>
//             </div>
//             <div className="flex justify-between">
//               <span className="text-gray-600 dark:text-gray-400">Max Supply</span>
//               <span className="font-semibold text-gray-900 dark:text-white">
//                 {coin.market_data?.max_supply?.toLocaleString() || 'N/A'}
//               </span>
//             </div>
//           </div>
//         </div>

//         {/* Description */}
//         {coin.description?.en && (
//           <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
//             <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
//               About {coin.name}
//             </h2>
//             <div 
//               className="text-gray-700 dark:text-gray-300 prose dark:prose-invert max-w-none"
//               dangerouslySetInnerHTML={{ __html: coin.description.en }}
//             />
//           </div>
//         )}

//         {/* Placeholder for Chart - We'll add this later */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow mt-6">
//   <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
//     Price Chart
//   </h2>
//   <CoinChart coinId={coinId} />
// </div>

//         {/* Placeholder for AI Insights - We'll add this later */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow mt-6">
//           <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
//             AI Insights
//           </h2>
//           <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
//             <p className="text-blue-800 dark:text-blue-300">
//               AI-powered insights will be added once we integrate RAG in Phase 7
//             </p>
//           </div>
//         </div>
//       </div>
//     </main>
//   );
// }





// app/coin/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { fetchCoinData } from '@/lib/coingecko';
import { formatPrice, formatLargeNumber, formatPercent } from '@/utils/formatters';
import Link from 'next/link';
import CoinChart from '../../../components/coinCharts';
import NewsSection from '@/components/NewsSection';
import AIInsights from '@/components/AIInsights';
import AIChatBox from '@/components/AIChatBox';

export default function CoinPage() {
  const params = useParams();
  const coinId = params.id as any;
  
  const [coin, setCoin] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inWatchlist, setInWatchlist] = useState(false);

  useEffect(() => {
    const loadCoinData = async () => {
      try {
        setLoading(true);
        const data = await fetchCoinData(coinId);
        setCoin(data);
        setError(null);
      } catch (err) {
        setError('Failed to load coin data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (coinId) {
      loadCoinData();
      checkWatchlist();
    }
  }, [coinId]);

  const checkWatchlist = () => {
    const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    setInWatchlist(watchlist.includes(coinId));
  };

  const toggleWatchlist = () => {
    const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    if (inWatchlist) {
      const updated = watchlist.filter((id: string) => id !== coinId);
      localStorage.setItem('watchlist', JSON.stringify(updated));
      setInWatchlist(false);
    } else {
      watchlist.push(coinId);
      localStorage.setItem('watchlist', JSON.stringify(watchlist));
      setInWatchlist(true);
    }
    
    // Dispatch custom event to update header count
    window.dispatchEvent(new Event('watchlist-updated'));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading coin data...</p>
        </div>
      </div>
    );
  }

  if (error || !coin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error || 'Coin not found'}</p>
          <Link 
            href="/"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link 
          href="/"
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6"
        >
          ← Back to Home
        </Link>

        {/* Coin Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow mb-6">
          <div className="flex items-center gap-4 mb-6">
            <img 
              src={coin.image?.large} 
              alt={coin.name} 
              className="w-16 h-16"
            />
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {coin.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 uppercase">
                {coin.symbol}
              </p>
            </div>
            
            {/* Watchlist Button */}
            <button
              onClick={toggleWatchlist}
              className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                inWatchlist
                  ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {inWatchlist ? (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  In Watchlist
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                  Add to Watchlist
                </>
              )}
            </button>

            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">Rank</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                #{coin.market_cap_rank}
              </p>
            </div>
          </div>

          {/* Price Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Current Price</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatPrice(coin.market_data?.current_price?.usd)}
              </p>
              <p className={`text-sm font-semibold mt-1 ${
                coin.market_data?.price_change_percentage_24h >= 0 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`}>
                {formatPercent(coin.market_data?.price_change_percentage_24h)} (24h)
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Market Cap</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatLargeNumber(coin.market_data?.market_cap?.usd)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">24h Volume</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatLargeNumber(coin.market_data?.total_volume?.usd)}
              </p>
            </div>
          </div>
        </div>

        {/* Price Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Price Statistics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">24h High</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {formatPrice(coin.market_data?.high_24h?.usd)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">24h Low</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {formatPrice(coin.market_data?.low_24h?.usd)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">All-Time High</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {formatPrice(coin.market_data?.ath?.usd)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">All-Time Low</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {formatPrice(coin.market_data?.atl?.usd)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Circulating Supply</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {coin.market_data?.circulating_supply?.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Max Supply</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {coin.market_data?.max_supply?.toLocaleString() || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        {coin.description?.en && (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              About {coin.name}
            </h2>
            <div 
              className="text-gray-700 dark:text-gray-300 prose dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: coin.description.en }}
            />
          </div>
        )}

        {/* Price Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Price Chart
          </h2>
          <CoinChart coinId={coinId} />
        </div>


        {/* News Section */}
        {/* <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow mb-6">
        <NewsSection coinSymbol={coin.symbol} coinName={coin.name} />
        </div> */}

        {/* Placeholder for AI Insights */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            AI Insights
          </h2>
           <AIInsights coinId={coinId} coinData={coin} />
         
        </div>

        {/* AI Chat */}
<AIChatBox coinSymbol={coin.symbol} coinName={coin.name} />
      </div>
    </main>
  );
}