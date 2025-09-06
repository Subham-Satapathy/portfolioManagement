import axios from 'axios';
import { StockQuote, FinanceApiResponse } from '@/types/portfolio';

// Simple in-memory cache
const cache = new Map<string, { data: StockQuote; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes (since we're hitting rate limits)

// Track if we've hit the API rate limit
let rateLimitHit = false;
let rateLimitTime = 0;

/**
 * Get cached data if still valid
 */
function getCachedData(key: string): StockQuote | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
}

/**
 * Set cached data
 */
function setCachedData(key: string, data: StockQuote): void {
  cache.set(key, { data, timestamp: Date.now() });
}

/**
 * Fetch stock data from Alpha Vantage API
 */
export async function fetchAlphaVantageData(symbol: string): Promise<FinanceApiResponse> {
  try {
    const cacheKey = `alpha_${symbol}`;
    const cached = getCachedData(cacheKey);
    if (cached) {
      return { success: true, data: cached, source: 'alpha_cache' };
    }

    // Check if we've hit rate limit recently (within last hour)
    if (rateLimitHit && Date.now() - rateLimitTime < 60 * 60 * 1000) {
      throw new Error('API rate limit reached - using mock data');
    }

    const apiKey = process.env.ALPHA_VANTAGE_API_KEY || 'demo';
    
    // Try both NSE and BSE symbols for Indian stocks
    const symbols = [`${symbol}.BSE`, `${symbol}.NSE`, symbol];
    
    for (const testSymbol of symbols) {
      try {
        const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${testSymbol}&apikey=${apiKey}`;
        
        const response = await axios.get(url, { timeout: 10000 });
        const data = response.data;

        // Check for API limit message
        if (data['Note']) {
          console.warn(`Alpha Vantage API limit reached: ${data['Note']}`);
          // Set global rate limit flag
          rateLimitHit = true;
          rateLimitTime = Date.now();
          throw new Error('API rate limit reached');
        }

        const quote = data['Global Quote'];
        if (!quote || quote['01. symbol'] === '') {
          continue; // Try next symbol
        }

        const stockData: StockQuote = {
          symbol,
          name: symbol,
          price: parseFloat(quote['05. price']) || 0,
          change: parseFloat(quote['09. change']) || 0,
          changePercent: parseFloat(quote['10. change percent']?.replace('%', '')) || 0,
          volume: parseInt(quote['06. volume']) || 0,
          marketCap: 0, // Not available in free tier
          peRatio: null, // Not available in free tier
          lastUpdated: new Date(),
        };

        setCachedData(cacheKey, stockData);
        
        return { success: true, data: stockData, source: 'alpha_vantage' };
      } catch (error) {
        continue; // Try next symbol
      }
    }

    throw new Error('No data available for any symbol variant');
  } catch (error) {
    console.error(`Alpha Vantage error for ${symbol}:`, error);
    return { success: false, data: null, error: error instanceof Error ? error.message : 'Unknown error', source: 'alpha_vantage' };
  }
}

/**
 * Fetch stock data with simplified strategy - Alpha Vantage only
 */
export async function fetchStockData(symbol: string): Promise<FinanceApiResponse> {
  // Try Alpha Vantage first
  try {
    const result = await fetchAlphaVantageData(symbol);
    if (result.success && result.data) {
      console.log(`✅ Successfully fetched ${symbol} from ${result.source}`);
      return result;
    }
    } catch {
      console.warn(`❌ Alpha Vantage failed for ${symbol}`);
      // Continue to fallback
    }

  // If Alpha Vantage fails, return consistent mock data
  console.warn(`⚠️ Alpha Vantage failed for ${symbol}, using consistent mock data`);
  const mockData = generateConsistentMockData(symbol);

  return { success: true, data: mockData, source: 'mock_fallback' };
}

/**
 * Get a list of popular Indian stocks to fetch
 */
function getIndianStocks(): string[] {
  return [
    'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK', 'KOTAKBANK', 'HINDUNILVR',
    'ITC', 'BHARTIARTL', 'SBIN', 'ASIANPAINT', 'MARUTI', 'AXISBANK', 'LT',
    'NESTLEIND', 'ULTRACEMCO', 'SUNPHARMA', 'TITAN', 'POWERGRID', 'NTPC',
    'ONGC', 'COALINDIA', 'TECHM', 'WIPRO', 'HCLTECH', 'BAJFINANCE', 'BAJAJFINSV',
    'DRREDDY', 'CIPLA', 'DIVISLAB', 'TATAMOTORS', 'TATASTEEL', 'JSWSTEEL',
    'ADANIPORTS', 'GRASIM', 'BRITANNIA', 'HEROMOTOCO', 'EICHERMOT', 'BAJAJHLDNG'
  ];
}

/**
 * Fetch multiple Indian stocks with parallel Promise.all() strategy
 */
export async function fetchMultipleStocks(symbols?: string[]): Promise<Map<string, StockQuote>> {
  // Use provided symbols or default to popular Indian stocks
  const stocksToFetch = symbols || getIndianStocks();
  const results = new Map<string, StockQuote>();
  
  // Check cache first for all symbols
  const uncachedSymbols: string[] = [];
  for (const symbol of stocksToFetch) {
    const cached = getCachedData(`alpha_${symbol}`);
    if (cached) {
      results.set(symbol, cached);
      console.log(`✅ Using cached data for ${symbol}`);
    } else {
      uncachedSymbols.push(symbol);
    }
  }
  
  // Only fetch uncached symbols if we haven't hit rate limit
  if (uncachedSymbols.length > 0 && !(rateLimitHit && Date.now() - rateLimitTime < 60 * 60 * 1000)) {
    console.log(`🚀 Fetching ${uncachedSymbols.length} stocks in parallel...`);
    
    // Create promises for all uncached symbols
    const fetchPromises = uncachedSymbols.map((symbol) => 
      fetchStockData(symbol).then(
        (result) => ({ symbol, result, success: true }),
        (error) => ({ symbol, result: null, success: false, error })
      )
    );
    
    // Wait for all promises to complete (even if some fail)
    const fetchResults = await Promise.allSettled(fetchPromises);
    
    // Process results
    for (const promiseResult of fetchResults) {
      if (promiseResult.status === 'fulfilled') {
        const { symbol, result, success } = promiseResult.value;
        if (success && result && result.success && result.data) {
          results.set(symbol, result.data);
        } else {
          // Fallback to mock data if API failed
          const error = 'error' in promiseResult.value ? promiseResult.value.error : null;
          console.warn(`API failed for ${symbol}:`, error?.message || 'Unknown error');
          const mockData = generateConsistentMockData(symbol);
          results.set(symbol, mockData);
        }
      } else {
        // This shouldn't happen with our current setup, but handle it just in case
        console.error(`Unexpected promise rejection:`, promiseResult.reason);
      }
    }
    
    console.log(`✅ Completed parallel fetch for ${uncachedSymbols.length} stocks`);
  } else if (uncachedSymbols.length > 0) {
    console.log(`⚠️ Skipping API calls for ${uncachedSymbols.length} symbols due to rate limit`);
    // Generate consistent mock data for uncached symbols
    for (const symbol of uncachedSymbols) {
      const mockData = generateConsistentMockData(symbol);
      results.set(symbol, mockData);
    }
  }
  
  return results;
}

/**
 * Generate consistent mock data based on symbol
 */
function generateConsistentMockData(symbol: string): StockQuote {
  // Use symbol as seed for consistent data
  const seed = symbol.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const random = (seed * 9301 + 49297) % 233280 / 233280; // Simple seeded random
  
  // Realistic price ranges for Indian stocks
  const priceRanges: { [key: string]: [number, number] } = {
    'RELIANCE': [2500, 3000],
    'TCS': [3500, 4000],
    'INFY': [1500, 2000],
    'HDFCBANK': [1500, 1800],
    'ICICIBANK': [900, 1200],
    'KOTAKBANK': [1600, 2000],
    'HINDUNILVR': [2400, 2800],
    'ITC': [400, 500],
    'BHARTIARTL': [800, 1000],
    'SBIN': [500, 700],
    'ASIANPAINT': [3000, 3500],
    'MARUTI': [8000, 10000],
    'AXISBANK': [1000, 1200],
    'LT': [3000, 3500],
    'NESTLEIND': [18000, 22000],
    'ULTRACEMCO': [6000, 8000],
    'SUNPHARMA': [1000, 1200],
    'TITAN': [2500, 3000],
    'POWERGRID': [200, 250],
    'NTPC': [200, 250],
    'ONGC': [150, 200],
    'COALINDIA': [200, 250],
    'TECHM': [1000, 1200],
    'WIPRO': [400, 500],
    'HCLTECH': [1000, 1200],
    'BAJFINANCE': [6000, 8000],
    'BAJAJFINSV': [1500, 2000],
    'DRREDDY': [5000, 6000],
    'CIPLA': [1000, 1200],
    'DIVISLAB': [3000, 4000],
    'TATAMOTORS': [400, 600],
    'TATASTEEL': [100, 150],
    'JSWSTEEL': [600, 800],
    'ADANIPORTS': [800, 1000],
    'GRASIM': [1500, 2000],
    'BRITANNIA': [4000, 5000],
    'HEROMOTOCO': [2500, 3000],
    'EICHERMOT': [3000, 4000],
    'BAJAJHLDNG': [6000, 8000]
  };

  const [minPrice, maxPrice] = priceRanges[symbol] || [100, 1000];
  const basePrice = minPrice + (maxPrice - minPrice) * random;
  const change = (random - 0.5) * (basePrice * 0.05); // ±5% change
  const changePercent = (change / basePrice) * 100;
  
  return {
    symbol,
    name: symbol,
    price: Math.round(basePrice * 100) / 100,
    change: Math.round(change * 100) / 100,
    changePercent: Math.round(changePercent * 100) / 100,
    volume: Math.floor(100000 + random * 900000),
    marketCap: Math.floor(basePrice * 1000000 * (0.5 + random)),
    peRatio: Math.round((15 + random * 35) * 100) / 100,
    lastUpdated: new Date(),
  };
}

/**
 * Clear cache
 */
export function clearCache(): void {
  cache.clear();
}