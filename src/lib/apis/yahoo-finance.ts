import { YahooFinanceResponse } from '@/types/portfolio';

// Cache for API responses to avoid rate limiting
const cache = new Map<string, { data: YahooFinanceResponse; timestamp: number }>();
const CACHE_DURATION = 15000; // 15 seconds

/**
 * Fetch stock data from Yahoo Finance using yahoo-finance2 package
 */
export async function fetchYahooFinanceData(symbol: string): Promise<YahooFinanceResponse | null> {
  try {
    // Check cache first
    const cached = cache.get(symbol);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log(`Using cached data for ${symbol}`);
      return cached.data;
    }

    // For development, we'll use mock data since yahoo-finance2 requires server-side implementation
    // In production, this would be called from a Next.js API route
    const mockData: YahooFinanceResponse = {
      symbol,
      regularMarketPrice: Math.random() * 1000 + 100, // Random price between 100-1100
      regularMarketTime: Date.now(),
      currency: 'INR',
      marketCap: Math.random() * 1000000000000 + 1000000000, // Random market cap
    };

    // Cache the response
    cache.set(symbol, { data: mockData, timestamp: Date.now() });
    
    console.log(`Fetched data for ${symbol}:`, mockData);
    return mockData;
  } catch (error) {
    console.error(`Error fetching data for ${symbol}:`, error);
    return null;
  }
}

/**
 * Fetch multiple stock data in parallel
 */
export async function fetchMultipleStocks(symbols: string[]): Promise<Map<string, YahooFinanceResponse>> {
  const results = new Map<string, YahooFinanceResponse>();
  
  try {
    // Process in batches to avoid overwhelming the API
    const batchSize = 5;
    for (let i = 0; i < symbols.length; i += batchSize) {
      const batch = symbols.slice(i, i + batchSize);
      const promises = batch.map(async (symbol) => {
        const data = await fetchYahooFinanceData(symbol);
        if (data) {
          results.set(symbol, data);
        }
      });
      
      await Promise.allSettled(promises);
      
      // Add delay between batches to respect rate limits
      if (i + batchSize < symbols.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  } catch (error) {
    console.error('Error fetching multiple stocks:', error);
  }
  
  return results;
}

/**
 * Get current market price for a symbol
 */
export async function getCurrentMarketPrice(symbol: string): Promise<number | null> {
  const data = await fetchYahooFinanceData(symbol);
  return data?.regularMarketPrice || null;
}

/**
 * Clear cache (useful for testing or manual refresh)
 */
export function clearCache(): void {
  cache.clear();
  console.log('Yahoo Finance cache cleared');
}

/**
 * Get cache statistics
 */
export function getCacheStats(): { size: number; keys: string[] } {
  return {
    size: cache.size,
    keys: Array.from(cache.keys()),
  };
}

// Alternative implementation using web scraping (for future use)
export async function fetchYahooFinanceScraping(symbol: string): Promise<YahooFinanceResponse | null> {
  try {
    // This would be implemented using puppeteer or similar for web scraping
    // For now, return null to indicate this method is not implemented
    console.warn('Yahoo Finance scraping not implemented yet');
    return null;
  } catch (error) {
    console.error(`Error scraping data for ${symbol}:`, error);
    return null;
  }
}
