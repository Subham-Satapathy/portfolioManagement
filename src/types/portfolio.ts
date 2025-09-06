// Portfolio data types based on the Excel layout structure

export interface StockHolding {
  id: string;
  no: number;                    // Serial number within sector
  particulars: string;           // Stock name (e.g., "Tanla", "Dmart")
  purchasePrice: number;         // Purchase price per share
  qty: number;                   // Quantity of shares
  investment: number;            // Calculated: Purchase Price × Qty
  portfolioPercentage: number;   // Calculated: (Investment / Total Investment) × 100
  exchange: 'NSE' | 'BSE';      // Stock exchange
  symbol: string;               // Stock symbol/ticker (e.g., "532790", "DMART", "ASTRAL")
  cmp: number;                  // Current Market Price
  presentValue: number;         // Calculated: CMP × Qty
  gainLoss: number;             // Calculated: Present Value - Investment
  gainLossPercentage: number;   // Calculated: (Gain/Loss / Investment) × 100
  marketCap?: number;           // Market Capitalization
  peRatio: number | null;       // P/E Ratio (TTM) - can be null or #N/A
  latestEarnings?: number;      // Latest earnings per share
  revenueTTM?: number;          // Revenue (Trailing Twelve Months)
  lastUpdated: Date;            // Timestamp of last data fetch
  isSectorHeader?: boolean;     // True for sector summary rows
  sector?: string;              // Sector name for grouping
}

export interface SectorSummary {
  sector: string;
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  gainLossPercentage: number;
  stockCount: number;
  portfolioPercentage: number;
}

export interface PortfolioData {
  holdings: StockHolding[];
  sectorSummaries: SectorSummary[];
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  totalGainLossPercentage: number;
  lastUpdated: Date;
}

// API Response types
export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  peRatio: number | null;
  lastUpdated: Date;
}

export interface FinanceApiResponse {
  success: boolean;
  data: StockQuote | null;
  error?: string;
  source: string;
}

export interface YahooFinanceResponse {
  symbol: string;
  regularMarketPrice: number;
  regularMarketTime: number;
  currency: string;
  marketCap?: number;
}

export interface AlternativeFinanceResponse {
  symbol: string;
  peRatio: number | null;
  earnings: number | null;
  revenue?: number;
  lastUpdated: string;
}

// Table column definitions for react-table
export interface TableColumn {
  id: string;
  header: string;
  accessorKey: string;
  cell?: (props: { getValue: () => unknown; row: { original: StockHolding } }) => React.ReactNode;
  enableSorting?: boolean;
  enableHiding?: boolean;
  size?: number;
  minSize?: number;
  maxSize?: number;
}

// Color coding for gain/loss
export type GainLossType = 'gain' | 'loss' | 'neutral';

export interface ColorCoding {
  gain: string;    // Green background
  loss: string;    // Red background
  neutral: string; // Default background
}

// Sector types based on the Excel data
export type SectorType = 'Consumer' | 'Power' | 'Pipe' | 'Others' | 'Technology' | 'Financials';

// Exchange types
export type ExchangeType = 'NSE' | 'BSE';

// Utility types for calculations
export interface CalculationResult {
  investment: number;
  presentValue: number;
  gainLoss: number;
  gainLossPercentage: number;
  portfolioPercentage: number;
}

// Error handling types
export interface ApiError {
  message: string;
  code?: string;
  retryable: boolean;
}

export interface LoadingState {
  isLoading: boolean;
  error: ApiError | null;
  lastFetch?: Date;
}
