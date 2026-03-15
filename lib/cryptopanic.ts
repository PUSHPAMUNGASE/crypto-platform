// lib/cryptopanic.ts
import axios from 'axios';

const API_KEY = process.env.NEXT_PUBLIC_CRYPTOPANIC_API_KEY;
const BASE_URL = 'https://cryptopanic.com/api/v1';

export interface NewsItem {
  id: number;
  title: string;
  url: string;
  published_at: string;
  domain: string;
  kind: string;
  currencies: Array<{ code: string; title: string }>;
  votes: {
    positive: number;
    negative: number;
    important: number;
    liked: number;
    disliked: number;
  };
}

export const fetchCoinNews = async (coinSymbol: string, limit: number = 10) => {
    try {
      const response = await axios.get(`/api/news`, {
        params: {
          currency: coinSymbol,
          limit: limit
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching coin news:', error);
      throw error;
    }
  };

// Fetch general crypto news
export const fetchGeneralNews = async (limit: number = 20) => {
  try {
    const response = await axios.get(`${BASE_URL}/posts/`, {
      params: {
        auth_token: API_KEY,
        kind: 'news',
        filter: 'hot',
        public: true
      }
    });
    
    return response.data.results.slice(0, limit);
  } catch (error) {
    console.error('Error fetching general news:', error);
    throw error;
  }
};