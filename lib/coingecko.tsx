// lib/coingecko.js
import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_COINGECKO_API_URL;

export const fetchAllCoins = async (page = 1, perPage = 100) => {
  try {
    const response = await axios.get(`/api/coins`, {
      params: {
        page: page,
        per_page: perPage
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching coins:', error);
    throw error;
  }
};

// Fetch single coin data
export const fetchCoinData = async (coinId: string) => {
  try {
    const response = await axios.get(`/api/coin/${coinId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching coin data:', error);
    throw error;
  }
};

// Fetch coin market chart (price history)
export const fetchCoinChart = async ({coinId}: {coinId: any []}, days = 7) => {
  try {
    const response = await axios.get(`${BASE_URL}/coins/${coinId}/market_chart`, {
      params: {
        vs_currency: 'usd',
        days: days
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching chart data:', error);
    throw error;
  }
};

// Search coins
export const searchCoins = async ({query}: {query: any []}) => {
  try {
    const response = await axios.get(`${BASE_URL}/search`, {
      params: { query }
    });
    return response.data.coins;
  } catch (error) {
    console.error('Error searching coins:', error);
    throw error;
  }
};