import { StockHolding, SectorSummary, CalculationResult } from '@/types/portfolio';

/**
 * Calculate investment amount (Purchase Price × Quantity)
 */
export function calculateInvestment(purchasePrice: number, qty: number): number {
  return purchasePrice * qty;
}

/**
 * Calculate present value (CMP × Quantity)
 */
export function calculatePresentValue(cmp: number, qty: number): number {
  return cmp * qty;
}

/**
 * Calculate gain/loss (Present Value - Investment)
 */
export function calculateGainLoss(presentValue: number, investment: number): number {
  return presentValue - investment;
}

/**
 * Calculate gain/loss percentage ((Gain/Loss / Investment) × 100)
 */
export function calculateGainLossPercentage(gainLoss: number, investment: number): number {
  if (investment === 0) return 0;
  return (gainLoss / investment) * 100;
}

/**
 * Calculate portfolio percentage ((Investment / Total Investment) × 100)
 */
export function calculatePortfolioPercentage(investment: number, totalInvestment: number): number {
  if (totalInvestment === 0) return 0;
  return (investment / totalInvestment) * 100;
}

/**
 * Calculate all financial metrics for a stock holding
 */
export function calculateStockMetrics(
  purchasePrice: number,
  qty: number,
  cmp: number,
  totalInvestment: number
): CalculationResult {
  const investment = calculateInvestment(purchasePrice, qty);
  const presentValue = calculatePresentValue(cmp, qty);
  const gainLoss = calculateGainLoss(presentValue, investment);
  const gainLossPercentage = calculateGainLossPercentage(gainLoss, investment);
  const portfolioPercentage = calculatePortfolioPercentage(investment, totalInvestment);

  return {
    investment,
    presentValue,
    gainLoss,
    gainLossPercentage,
    portfolioPercentage,
  };
}

/**
 * Calculate sector summary from holdings
 */
export function calculateSectorSummary(holdings: StockHolding[], sector: string): SectorSummary {
  const sectorHoldings = holdings.filter(
    holding => holding.sector === sector && !holding.isSectorHeader
  );

  const totalInvestment = sectorHoldings.reduce((sum, holding) => sum + holding.investment, 0);
  const totalPresentValue = sectorHoldings.reduce((sum, holding) => sum + holding.presentValue, 0);
  const totalGainLoss = totalPresentValue - totalInvestment;
  const gainLossPercentage = calculateGainLossPercentage(totalGainLoss, totalInvestment);

  // Calculate portfolio percentage for the sector
  const allHoldings = holdings.filter(holding => !holding.isSectorHeader);
  const totalPortfolioInvestment = allHoldings.reduce((sum, holding) => sum + holding.investment, 0);
  const portfolioPercentage = calculatePortfolioPercentage(totalInvestment, totalPortfolioInvestment);

  return {
    sector,
    totalInvestment,
    totalPresentValue,
    totalGainLoss,
    gainLossPercentage,
    stockCount: sectorHoldings.length,
    portfolioPercentage,
  };
}

/**
 * Calculate total portfolio metrics
 */
export function calculatePortfolioTotals(holdings: StockHolding[]): {
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  totalGainLossPercentage: number;
} {
  const nonHeaderHoldings = holdings.filter(holding => !holding.isSectorHeader);
  
  const totalInvestment = nonHeaderHoldings.reduce((sum, holding) => sum + holding.investment, 0);
  const totalPresentValue = nonHeaderHoldings.reduce((sum, holding) => sum + holding.presentValue, 0);
  const totalGainLoss = totalPresentValue - totalInvestment;
  const totalGainLossPercentage = calculateGainLossPercentage(totalGainLoss, totalInvestment);

  return {
    totalInvestment,
    totalPresentValue,
    totalGainLoss,
    totalGainLossPercentage,
  };
}

/**
 * Update all calculated fields for a portfolio
 */
export function updatePortfolioCalculations(holdings: StockHolding[]): StockHolding[] {
  const nonHeaderHoldings = holdings.filter(holding => !holding.isSectorHeader);
  const totalInvestment = nonHeaderHoldings.reduce((sum, holding) => sum + holding.investment, 0);

  return holdings.map(holding => {
    if (holding.isSectorHeader) {
      return holding; // Don't recalculate sector headers
    }

    const metrics = calculateStockMetrics(
      holding.purchasePrice,
      holding.qty,
      holding.cmp,
      totalInvestment
    );

    return {
      ...holding,
      investment: metrics.investment,
      presentValue: metrics.presentValue,
      gainLoss: metrics.gainLoss,
      gainLossPercentage: metrics.gainLossPercentage,
      portfolioPercentage: metrics.portfolioPercentage,
    };
  });
}

/**
 * Get unique sectors from holdings
 */
export function getUniqueSectors(holdings: StockHolding[]): string[] {
  const sectors = holdings
    .filter(holding => holding.sector && !holding.isSectorHeader)
    .map(holding => holding.sector!);
  
  return Array.from(new Set(sectors));
}

/**
 * Format currency values
 */
export function formatCurrency(value: number, currency: string = '₹'): string {
  return `${currency}${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Format percentage values
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Get color class for gain/loss
 */
export function getGainLossColorClass(gainLoss: number): string {
  if (gainLoss > 0) return 'text-green-600 bg-green-50';
  if (gainLoss < 0) return 'text-red-600 bg-red-50';
  return 'text-gray-600 bg-gray-50';
}

/**
 * Get background color class for gain/loss (for table cells)
 */
export function getGainLossBackgroundClass(gainLoss: number): string {
  if (gainLoss > 0) return 'bg-green-100';
  if (gainLoss < 0) return 'bg-red-100';
  return 'bg-gray-50';
}

/**
 * Check if P/E ratio is high (for highlighting)
 */
export function isHighPERatio(peRatio: number | null, threshold: number = 50): boolean {
  return peRatio !== null && peRatio > threshold;
}

/**
 * Format P/E ratio display
 */
export function formatPERatio(peRatio: number | null): string {
  if (peRatio === null) return 'N/A';
  return peRatio.toFixed(2);
}
