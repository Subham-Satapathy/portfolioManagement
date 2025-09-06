'use client';

import React, { useMemo } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
} from '@tanstack/react-table';
import { StockHolding } from '@/types/portfolio';
import {
  formatCurrency,
  formatPercentage,
  getGainLossBackgroundClass,
  getGainLossColorClass,
  formatPERatio,
  isHighPERatio,
} from '@/lib/calculations';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface PortfolioTableProps {
  data: StockHolding[];
  isLoading?: boolean;
}

const columnHelper = createColumnHelper<StockHolding>();

export default function PortfolioTable({ data, isLoading = false }: PortfolioTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('no', {
        header: 'No',
        cell: (info) => (
          <div className="text-center font-medium">
            {info.getValue() === 0 ? '' : info.getValue()}
          </div>
        ),
        size: 50,
      }),
      columnHelper.accessor('particulars', {
        header: 'Particulars',
        cell: (info) => {
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className={`font-medium ${isSectorHeader ? 'font-bold text-blue-800' : ''}`}>
              {info.getValue()}
            </div>
          );
        },
        size: 150,
      }),
      columnHelper.accessor('purchasePrice', {
        header: 'Purchase Price',
        cell: (info) => {
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className="text-right">
              {isSectorHeader ? '' : formatCurrency(info.getValue())}
            </div>
          );
        },
        size: 120,
      }),
      columnHelper.accessor('qty', {
        header: 'Qty',
        cell: (info) => {
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className="text-right">
              {isSectorHeader ? '' : info.getValue().toLocaleString()}
            </div>
          );
        },
        size: 80,
      }),
      columnHelper.accessor('investment', {
        header: 'Investment',
        cell: (info) => {
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className={`text-right font-medium ${isSectorHeader ? 'font-bold' : ''}`}>
              {formatCurrency(info.getValue())}
            </div>
          );
        },
        size: 120,
      }),
      columnHelper.accessor('portfolioPercentage', {
        header: 'Portfolio (%)',
        cell: (info) => {
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className={`text-right ${isSectorHeader ? 'font-bold' : ''}`}>
              {formatPercentage(info.getValue())}
            </div>
          );
        },
        size: 100,
      }),
      columnHelper.accessor('exchange', {
        header: 'NSE/BSE',
        cell: (info) => {
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className="text-center">
              {isSectorHeader ? '' : info.getValue()}
            </div>
          );
        },
        size: 80,
      }),
      columnHelper.accessor('symbol', {
        header: 'Symbol',
        cell: (info) => {
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className="text-center font-mono text-sm">
              {isSectorHeader ? '' : info.getValue()}
            </div>
          );
        },
        size: 100,
      }),
      columnHelper.accessor('cmp', {
        header: 'CMP',
        cell: (info) => {
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className="text-right font-medium">
              {isSectorHeader ? '' : formatCurrency(info.getValue())}
            </div>
          );
        },
        size: 100,
      }),
      columnHelper.accessor('presentValue', {
        header: 'Present Value',
        cell: (info) => {
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className={`text-right font-medium ${isSectorHeader ? 'font-bold' : ''}`}>
              {formatCurrency(info.getValue())}
            </div>
          );
        },
        size: 120,
      }),
      columnHelper.accessor('gainLoss', {
        header: 'Gain/Loss',
        cell: (info) => {
          const value = info.getValue();
          const isSectorHeader = info.row.original.isSectorHeader;
          const colorClass = getGainLossColorClass(value);
          const bgClass = getGainLossBackgroundClass(value);
          
          return (
            <div className={`text-right font-medium ${isSectorHeader ? 'font-bold' : ''} ${colorClass} ${bgClass} px-2 py-1 rounded`}>
              {formatCurrency(value)}
            </div>
          );
        },
        size: 120,
      }),
      columnHelper.accessor('gainLossPercentage', {
        header: 'Gain/Loss (%)',
        cell: (info) => {
          const value = info.getValue();
          const isSectorHeader = info.row.original.isSectorHeader;
          const colorClass = getGainLossColorClass(value);
          const bgClass = getGainLossBackgroundClass(value);
          
          return (
            <div className={`text-right font-medium ${isSectorHeader ? 'font-bold' : ''} ${colorClass} ${bgClass} px-2 py-1 rounded`}>
              {formatPercentage(value)}
            </div>
          );
        },
        size: 120,
      }),
      columnHelper.accessor('marketCap', {
        header: 'Market Cap',
        cell: (info) => {
          const value = info.getValue();
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className="text-right">
              {isSectorHeader || !value ? '' : formatCurrency(value)}
            </div>
          );
        },
        size: 120,
      }),
      columnHelper.accessor('peRatio', {
        header: 'P/E (TTM)',
        cell: (info) => {
          const value = info.getValue();
          const isSectorHeader = info.row.original.isSectorHeader;
          const isHigh = isHighPERatio(value);
          
          return (
            <div className={`text-right ${isHigh ? 'bg-red-100 text-red-800 font-bold' : ''}`}>
              {isSectorHeader ? '' : formatPERatio(value)}
            </div>
          );
        },
        size: 100,
      }),
      columnHelper.accessor('latestEarnings', {
        header: 'Latest',
        cell: (info) => {
          const value = info.getValue();
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className="text-right">
              {isSectorHeader || !value ? '' : formatCurrency(value)}
            </div>
          );
        },
        size: 100,
      }),
      columnHelper.accessor('revenueTTM', {
        header: 'Revenue (TTM)',
        cell: (info) => {
          const value = info.getValue();
          const isSectorHeader = info.row.original.isSectorHeader;
          return (
            <div className="text-right">
              {isSectorHeader || !value ? '' : formatCurrency(value)}
            </div>
          );
        },
        size: 120,
      }),
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="animate-pulse">
          <div className="h-12 bg-gray-200 rounded mb-4"></div>
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-8 bg-gray-100 rounded mb-2"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="min-w-full border-collapse border border-gray-300">
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="bg-gray-50">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700"
                  style={{ width: header.getSize() }}
                >
                  {header.isPlaceholder ? null : (
                    <div
                      className={`flex items-center gap-1 ${
                        header.column.getCanSort() ? 'cursor-pointer select-none' : ''
                      }`}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() && (
                        <span className="ml-1">
                          {header.column.getIsSorted() === 'desc' ? (
                            <ArrowDown className="h-4 w-4" />
                          ) : header.column.getIsSorted() === 'asc' ? (
                            <ArrowUp className="h-4 w-4" />
                          ) : (
                            <ArrowUpDown className="h-4 w-4" />
                          )}
                        </span>
                      )}
                    </div>
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => {
            const isSectorHeader = row.original.isSectorHeader;
            return (
              <tr
                key={row.id}
                className={`${
                  isSectorHeader
                    ? 'bg-blue-50 font-bold border-t-2 border-blue-200'
                    : 'hover:bg-gray-50'
                }`}
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className="border border-gray-300 px-3 py-2"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
