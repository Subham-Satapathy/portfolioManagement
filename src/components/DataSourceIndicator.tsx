'use client';

import React from 'react';
import { Wifi, WifiOff, Database, Globe } from 'lucide-react';

interface DataSourceIndicatorProps {
  source: string;
  lastUpdated: Date;
  isOnline: boolean;
}

export default function DataSourceIndicator({ source, lastUpdated, isOnline }: DataSourceIndicatorProps) {
  const getSourceInfo = (source: string) => {
    switch (source) {
      case 'yahoo_scraping':
        return { icon: Globe, label: 'Yahoo Finance', color: 'text-blue-600' };
      case 'alpha_vantage':
        return { icon: Database, label: 'Alpha Vantage', color: 'text-green-600' };
      case 'iex_cloud':
        return { icon: Database, label: 'IEX Cloud', color: 'text-purple-600' };
      case 'mock_fallback':
        return { icon: WifiOff, label: 'Mock Data', color: 'text-orange-600' };
      default:
        return { icon: Database, label: 'API', color: 'text-gray-600' };
    }
  };

  const sourceInfo = getSourceInfo(source);
  const Icon = sourceInfo.icon;

  return (
    <div className="flex items-center gap-2 text-sm text-gray-600">
      <div className="flex items-center gap-1">
        {isOnline ? (
          <Wifi className="h-4 w-4 text-green-500" />
        ) : (
          <WifiOff className="h-4 w-4 text-red-500" />
        )}
        <Icon className={`h-4 w-4 ${sourceInfo.color}`} />
        <span className={sourceInfo.color}>
          {sourceInfo.label}
        </span>
      </div>
      <span className="text-gray-400">•</span>
      <span>
        Updated: {lastUpdated.toLocaleTimeString()}
      </span>
    </div>
  );
}
