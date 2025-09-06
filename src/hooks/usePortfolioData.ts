'use client';

import { useState, useEffect, useCallback } from 'react';
import { StockHolding, PortfolioData } from '@/types/portfolio';
import { updatePortfolioCalculations } from '@/lib/calculations';

interface UsePortfolioDataReturn {
  portfolioData: PortfolioData | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refreshData: () => Promise<void>;
  isRefreshing: boolean;
}

export function usePortfolioData(): UsePortfolioDataReturn {
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch real-time stock data from API
  const fetchStockPrices = useCallback(async (): Promise<Map<string, { symbol: string; name: string; price: number; change: number; changePercent: number; volume: number; marketCap: number; peRatio: number | null; lastUpdated: string }>> => {
    try {
      console.log('Fetching popular Indian stocks...');

      // Call our API endpoint to get popular Indian stocks
      const response = await fetch('/api/stocks', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch stock data');
      }

      console.log(`✅ Fetched ${result.count} Indian stocks`);
      return new Map(Object.entries(result.data));
    } catch (error) {
      console.error('Error fetching stock prices:', error);
      return new Map();
    }
  }, []);

  // Load and refresh portfolio data
  const loadPortfolioData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      // Fetch real-time data for popular Indian stocks
      const stockDataMap = await fetchStockPrices();

      if (stockDataMap.size === 0) {
        throw new Error('No stock data available');
      }

      // Create dynamic portfolio holdings from fetched stocks
      const holdings: StockHolding[] = [];

      // Define sectors for Indian stocks
      const sectorMapping: { [key: string]: string } = {
        'RELIANCE': 'Energy',
        'TCS': 'Technology',
        'INFY': 'Technology',
        'HDFCBANK': 'Financials',
        'ICICIBANK': 'Financials',
        'KOTAKBANK': 'Financials',
        'HINDUNILVR': 'Consumer',
        'ITC': 'Consumer',
        'BHARTIARTL': 'Telecom',
        'SBIN': 'Financials',
        'ASIANPAINT': 'Consumer',
        'MARUTI': 'Automotive',
        'AXISBANK': 'Financials',
        'LT': 'Infrastructure',
        'NESTLEIND': 'Consumer',
        'ULTRACEMCO': 'Materials',
        'SUNPHARMA': 'Healthcare',
        'TITAN': 'Consumer',
        'POWERGRID': 'Utilities',
        'NTPC': 'Utilities',
        'ONGC': 'Energy',
        'COALINDIA': 'Energy',
        'TECHM': 'Technology',
        'WIPRO': 'Technology',
        'HCLTECH': 'Technology',
        'BAJFINANCE': 'Financials',
        'BAJAJFINSV': 'Financials',
        'DRREDDY': 'Healthcare',
        'CIPLA': 'Healthcare',
        'DIVISLAB': 'Healthcare',
        'TATAMOTORS': 'Automotive',
        'TATASTEEL': 'Materials',
        'JSWSTEEL': 'Materials',
        'ADANIPORTS': 'Infrastructure',
        'GRASIM': 'Materials',
        'BRITANNIA': 'Consumer',
        'HEROMOTOCO': 'Automotive',
        'EICHERMOT': 'Automotive',
        'BAJAJHLDNG': 'Financials'
      };

      // Group stocks by sector
      const sectorGroups: { [sector: string]: { symbol: string; name: string; price: number; change: number; changePercent: number; volume: number; marketCap: number; peRatio: number | null; lastUpdated: string }[] } = {};
      
      for (const [symbol, stockData] of stockDataMap) {
        const sector = sectorMapping[symbol] || 'Others';
        if (!sectorGroups[sector]) {
          sectorGroups[sector] = [];
        }
        sectorGroups[sector].push({ ...stockData });
      }

      // Create holdings for each sector
      for (const [sector, stocks] of Object.entries(sectorGroups)) {
        // Add sector header (will be updated with totals later)
        holdings.push({
          id: `sector-${sector}`,
          no: 0,
          particulars: `${sector} Sector`,
          purchasePrice: 0,
          qty: 0,
          investment: 0,
          portfolioPercentage: 0,
          exchange: 'NSE',
          symbol: '',
          cmp: 0,
          presentValue: 0,
          gainLoss: 0,
          gainLossPercentage: 0,
          peRatio: null,
          lastUpdated: new Date(),
          isSectorHeader: true,
          sector: sector
        });

        // Add stocks in this sector
        stocks.forEach((stock, index) => {
          // Use symbol as seed for consistent purchase price and quantity
          const seed = stock.symbol.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
          const random = (seed * 9301 + 49297) % 233280 / 233280;
          
          const purchasePrice = stock.price * (0.85 + random * 0.3); // Consistent purchase price (85-115% of current)
          const qty = Math.floor(10 + random * 90); // Consistent quantity (10-100 shares)
          const investment = purchasePrice * qty;
          const presentValue = stock.price * qty;
          const gainLoss = presentValue - investment;
          const gainLossPercentage = (gainLoss / investment) * 100;

          holdings.push({
            id: `stock-${stock.symbol}`,
            no: index + 1,
            particulars: stock.name || stock.symbol,
            purchasePrice: Math.round(purchasePrice * 100) / 100,
            qty: qty,
            investment: Math.round(investment * 100) / 100,
            portfolioPercentage: 0, // Will be calculated later
            exchange: 'NSE',
            symbol: stock.symbol,
            cmp: Math.round(stock.price * 100) / 100,
            presentValue: Math.round(presentValue * 100) / 100,
            gainLoss: Math.round(gainLoss * 100) / 100,
            gainLossPercentage: Math.round(gainLossPercentage * 100) / 100,
            peRatio: stock.peRatio,
            lastUpdated: new Date(stock.lastUpdated),
            isSectorHeader: false,
            sector: sector
          });
        });
      }

      // Calculate sector totals after all stocks are added
      const sectorTotals: { [sector: string]: { investment: number; presentValue: number; gainLoss: number; stockCount: number } } = {};
      
      // Calculate totals for each sector
      for (const holding of holdings) {
        if (!holding.isSectorHeader && holding.sector) {
          const sector = holding.sector;
          if (!sectorTotals[sector]) {
            sectorTotals[sector] = { investment: 0, presentValue: 0, gainLoss: 0, stockCount: 0 };
          }
          sectorTotals[sector].investment += holding.investment;
          sectorTotals[sector].presentValue += holding.presentValue;
          sectorTotals[sector].gainLoss += holding.gainLoss;
          sectorTotals[sector].stockCount += 1;
        }
      }

      // Update sector headers with calculated totals
      for (const holding of holdings) {
        if (holding.isSectorHeader && holding.sector && sectorTotals[holding.sector]) {
          const totals = sectorTotals[holding.sector];
          holding.investment = Math.round(totals.investment * 100) / 100;
          holding.presentValue = Math.round(totals.presentValue * 100) / 100;
          holding.gainLoss = Math.round(totals.gainLoss * 100) / 100;
          holding.gainLossPercentage = totals.investment > 0 ? Math.round((totals.gainLoss / totals.investment) * 100 * 100) / 100 : 0;
          holding.qty = totals.stockCount; // Show number of stocks in sector
        }
      }

      // Recalculate all metrics
      const recalculatedHoldings = updatePortfolioCalculations(holdings);

      // Calculate totals
      const nonHeaderHoldings = recalculatedHoldings.filter(holding => !holding.isSectorHeader);
      const totalInvestment = nonHeaderHoldings.reduce((sum, holding) => sum + holding.investment, 0);
      const totalPresentValue = nonHeaderHoldings.reduce((sum, holding) => sum + holding.presentValue, 0);
      const totalGainLoss = totalPresentValue - totalInvestment;
      const totalGainLossPercentage = totalInvestment > 0 ? (totalGainLoss / totalInvestment) * 100 : 0;

      // Update sector headers with portfolio percentages now that we have total investment
      for (const holding of recalculatedHoldings) {
        if (holding.isSectorHeader && totalInvestment > 0) {
          holding.portfolioPercentage = Math.round((holding.investment / totalInvestment) * 100 * 100) / 100;
        }
      }

      const portfolioData: PortfolioData = {
        holdings: recalculatedHoldings,
        sectorSummaries: [], // Will be calculated if needed
        totalInvestment,
        totalPresentValue,
        totalGainLoss,
        totalGainLossPercentage,
        lastUpdated: new Date(),
      };

      setPortfolioData(portfolioData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error loading portfolio data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load portfolio data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [fetchStockPrices]);

  // Manual refresh function
  const refreshData = useCallback(async () => {
    await loadPortfolioData(true);
  }, [loadPortfolioData]);

  // Load data on mount
  useEffect(() => {
    loadPortfolioData();
  }, [loadPortfolioData]);

  // Auto-refresh every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isLoading && !isRefreshing) {
        loadPortfolioData(true);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [loadPortfolioData, isLoading, isRefreshing]);

  return {
    portfolioData,
    isLoading,
    error,
    lastUpdated,
    refreshData,
    isRefreshing,
  };
}
