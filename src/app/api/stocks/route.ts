import { NextRequest, NextResponse } from 'next/server';
import { fetchStockData, fetchMultipleStocks } from '@/lib/apis/finance-api';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const symbols = searchParams.get('symbols');

    if (symbol) {
      // Fetch single stock
      const result = await fetchStockData(symbol);
      
      if (result.success) {
        return NextResponse.json({
          success: true,
          data: result.data,
          source: result.source,
        });
      } else {
        return NextResponse.json({
          success: false,
          error: result.error,
        }, { status: 500 });
      }
    } else if (symbols) {
      // Fetch specific multiple stocks
      const symbolArray = symbols.split(',');
      const results = await fetchMultipleStocks(symbolArray);
      
      return NextResponse.json({
        success: true,
        data: Object.fromEntries(results),
        count: results.size,
      });
    } else {
      // Fetch popular Indian stocks (default behavior)
      const results = await fetchMultipleStocks();
      
      return NextResponse.json({
        success: true,
        data: Object.fromEntries(results),
        count: results.size,
      });
    }
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { symbols } = body;

    if (symbols && Array.isArray(symbols)) {
      // Fetch specific stocks if provided
      const results = await fetchMultipleStocks(symbols);
      
      return NextResponse.json({
        success: true,
        data: Object.fromEntries(results),
        count: results.size,
      });
    } else {
      // Fetch popular Indian stocks (default behavior)
      const results = await fetchMultipleStocks();
      
      return NextResponse.json({
        success: true,
        data: Object.fromEntries(results),
        count: results.size,
      });
    }
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}
