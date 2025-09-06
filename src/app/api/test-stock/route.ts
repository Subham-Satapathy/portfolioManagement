import { NextRequest, NextResponse } from 'next/server';
import { fetchStockData } from '@/lib/apis/finance-api';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol') || 'RELIANCE';

    console.log(`Testing stock data fetch for: ${symbol}`);
    
    const result = await fetchStockData(symbol);
    
    return NextResponse.json({
      success: result.success,
      symbol,
      data: result.data,
      source: result.source,
      error: result.error,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Test API Error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}
