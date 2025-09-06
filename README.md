# 📊 Dynamic Portfolio Dashboard

A modern, real-time portfolio management dashboard built with Next.js, TypeScript, and Tailwind CSS. Features live stock data, sector-wise analysis, and responsive design.

## ✨ Features

- **🚀 Real-time Data**: Live stock prices updated every 15 seconds
- **📈 Portfolio Analytics**: Investment tracking with gain/loss calculations
- **🏢 Sector Grouping**: Stocks organized by sectors with aggregated totals
- **⚡ Parallel Processing**: Optimized API calls using Promise.allSettled()
- **🎨 Responsive Design**: Beautiful UI with Tailwind CSS
- **🔒 Type Safety**: Full TypeScript implementation
- **📱 Mobile Friendly**: Responsive design for all devices

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Data**: Alpha Vantage API, Mock Data Fallback
- **State Management**: React Hooks (useState, useEffect, useCallback)
- **Table**: @tanstack/react-table
- **HTTP Client**: Axios, Fetch API

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/portfolio-dashboard.git
   cd portfolio-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Add your Alpha Vantage API key to `.env.local`:
   ```
   ALPHA_VANTAGE_API_KEY=your_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📊 Portfolio Features

### Stock Data
- **39 Popular Indian Stocks**: RELIANCE, TCS, INFY, HDFCBANK, and more
- **Real-time Prices**: Current market prices with live updates
- **Consistent Mock Data**: Fallback data for reliable testing

### Portfolio Calculations
- **Investment Tracking**: Purchase price × quantity
- **Present Value**: Current market value
- **Gain/Loss**: Profit/loss with percentage
- **Portfolio Percentage**: Individual stock allocation

### Sector Analysis
- **8 Sectors**: Energy, Technology, Financials, Consumer, etc.
- **Sector Totals**: Aggregated investment and performance
- **Visual Indicators**: Color-coded gains/losses

## 🔧 API Integration

### Alpha Vantage API
- **Primary Data Source**: Real-time stock quotes
- **Rate Limiting**: 25 requests/day (free tier)
- **Fallback Strategy**: Consistent mock data when rate limited

### Data Flow
1. **Parallel Fetching**: All stocks fetched simultaneously
2. **Caching**: 5-minute cache for performance
3. **Error Handling**: Graceful fallback to mock data
4. **Consistency**: Seeded random data for stable testing

## 📱 Responsive Design

- **Desktop**: Full table with all columns
- **Tablet**: Optimized column layout
- **Mobile**: Horizontal scroll with essential columns

## 🎨 UI Components

- **Portfolio Table**: Sortable, responsive data table
- **Summary Cards**: Total investment, present value, gain/loss
- **Loading States**: Skeleton loaders and progress indicators
- **Error Handling**: User-friendly error messages

## 🚀 Performance Optimizations

- **Parallel API Calls**: Promise.allSettled() for concurrent requests
- **Caching Strategy**: In-memory cache with TTL
- **Rate Limit Management**: Intelligent API usage
- **Consistent Mock Data**: Seeded random generation

## 📁 Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   └── page.tsx           # Main dashboard page
├── components/            # React components
│   ├── PortfolioTable.tsx # Main portfolio table
│   └── DataSourceIndicator.tsx
├── hooks/                 # Custom React hooks
│   └── usePortfolioData.ts
├── lib/                   # Utility libraries
│   ├── apis/             # API integrations
│   └── calculations.ts   # Financial calculations
├── types/                # TypeScript definitions
│   └── portfolio.ts
└── data/                 # Sample data
    └── sample-portfolio.json
```

## 🔑 Environment Variables

```env
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key
```

## 📈 Future Enhancements

- [ ] User authentication and portfolio management
- [ ] Additional stock exchanges (BSE, international)
- [ ] Advanced charting and analytics
- [ ] Portfolio rebalancing suggestions
- [ ] Export functionality (PDF, Excel)
- [ ] Dark mode theme

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Alpha Vantage](https://www.alphavantage.co/) for financial data API
- [Next.js](https://nextjs.org/) for the React framework
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [TanStack Table](https://tanstack.com/table) for data table functionality

---

**Built with ❤️ using Next.js, TypeScript, and Tailwind CSS**