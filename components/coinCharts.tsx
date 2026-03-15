// components/CoinChart.tsx
'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

interface ChartData {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

interface CoinChartProps {
  coinId: string;
}

export default function CoinChart({ coinId }: CoinChartProps) {
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [timeRange, setTimeRange] = useState('7');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChartData();
  }, [coinId, timeRange]);

  const fetchChartData = async () => {
    setLoading(true);
   
    try {
      // Use your API route instead of direct CoinGecko call
      const response = await fetch(`/api/coin/${coinId}/chart?days=${timeRange}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch chart data');
      }
      
      const data = await response.json();
      setChartData(data);
    } catch (error: any) {
      console.error('Error fetching chart data:', error);
    
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-96 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!chartData || !chartData.prices.length) {
    return (
      <div className="w-full h-96 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">No chart data available</p>
      </div>
    );
  }

  // Calculate min/max for scaling
  const prices = chartData.prices.map(p => p[1]);
  const maxPrice = Math.max(...prices);
  const minPrice = Math.min(...prices);
  const priceRange = maxPrice - minPrice;

  // Determine if price is going up or down
  const firstPrice = prices[0];
  const lastPrice = prices[prices.length - 1];
  const isPositive = lastPrice >= firstPrice;

  // Generate SVG path
  const width = 1000;
  const height = 400;
  const padding = 50;

  const points = chartData.prices.map((price, index) => {
    const x = (index / (chartData.prices.length - 1)) * (width - 2 * padding) + padding;
    const y = height - padding - ((price[1] - minPrice) / priceRange) * (height - 2 * padding);
    return `${x},${y}`;
  });

  const pathData = `M ${points.join(' L ')}`;

  // Format date for time labels
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    if (timeRange === '1') {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="w-full">
      {/* Time Range Selector */}
      <div className="flex gap-2 mb-6">
        {[
          { days: '1', label: '24H' },
          { days: '7', label: '7D' },
          { days: '30', label: '1M' },
          { days: '90', label: '3M' },
          { days: '365', label: '1Y' }
        ].map((range) => (
          <button
            key={range.days}
            onClick={() => setTimeRange(range.days)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              timeRange === range.days
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            {range.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full"
          style={{ minHeight: '400px' }}
        >
          {/* Horizontal grid lines */}
          {[0, 1, 2, 3, 4].map((i) => {
            const y = padding + (i * (height - 2 * padding)) / 4;
            const price = maxPrice - (i * priceRange) / 4;
            return (
              <g key={i}>
                <line
                  x1={padding}
                  y1={y}
                  x2={width - padding}
                  y2={y}
                  stroke="#374151"
                  strokeWidth="1"
                  opacity="0.2"
                />
                <text
                  x={padding - 10}
                  y={y + 5}
                  textAnchor="end"
                  fontSize="12"
                  fill="#9CA3AF"
                >
                  ${price.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </text>
              </g>
            );
          })}

          {/* Time labels on x-axis */}
          {[0, Math.floor(chartData.prices.length / 2), chartData.prices.length - 1].map((index) => {
            const x = (index / (chartData.prices.length - 1)) * (width - 2 * padding) + padding;
            return (
              <text
                key={index}
                x={x}
                y={height - padding + 20}
                textAnchor="middle"
                fontSize="12"
                fill="#9CA3AF"
              >
                {formatDate(chartData.prices[index][0])}
              </text>
            );
          })}

          {/* Gradient fill */}
          <defs>
            <linearGradient id={`chartGradient-${isPositive ? 'green' : 'red'}`} x1="0" x2="0" y1="0" y2="1">
              <stop 
                offset="0%" 
                stopColor={isPositive ? '#10B981' : '#EF4444'} 
                stopOpacity="0.3" 
              />
              <stop 
                offset="100%" 
                stopColor={isPositive ? '#10B981' : '#EF4444'} 
                stopOpacity="0" 
              />
            </linearGradient>
          </defs>

          {/* Area fill */}
          <path
            d={`${pathData} L ${width - padding},${height - padding} L ${padding},${height - padding} Z`}
            fill={`url(#chartGradient-${isPositive ? 'green' : 'red'})`}
          />

          {/* Line */}
          <path
            d={pathData}
            fill="none"
            stroke={isPositive ? '#10B981' : '#EF4444'}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Chart Statistics */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">High</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              ${maxPrice.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 6
              })}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Low</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              ${minPrice.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 6
              })}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Change</p>
            <p className={`text-lg font-semibold ${
              isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
              {isPositive ? '+' : ''}
              {(((lastPrice - firstPrice) / firstPrice) * 100).toFixed(2)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}