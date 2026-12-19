import React from 'react';
import { OrderBook, CryptoCoin } from '../../lib/cryptoMarketService';

interface MarketDepthChartProps {
  coin: CryptoCoin;
  orderBook: OrderBook;
  onQuickOrderSelect?: (price: number, amount: number) => void;
}

export const MarketDepthChart: React.FC<MarketDepthChartProps> = ({
  coin,
  orderBook,
  onQuickOrderSelect
}) => {
  const { bids, asks, spread, spreadPercent } = orderBook;

  const width = 500;
  const height = 180;
  const padding = { top: 15, right: 10, bottom: 25, left: 10 };

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const midX = padding.left + chartWidth / 2;

  // Calculate cumulative depth for curves
  let cumBidTotal = 0;
  const bidPoints = bids.slice(0, 8).map(b => {
    cumBidTotal += b.amount;
    return { price: b.price, cumAmount: cumBidTotal };
  });

  let cumAskTotal = 0;
  const askPoints = asks.slice(0, 8).map(a => {
    cumAskTotal += a.amount;
    return { price: a.price, cumAmount: cumAskTotal };
  });

  const maxCum = Math.max(cumBidTotal, cumAskTotal, 1);

  // Generate SVG paths for bids (left to mid) and asks (mid to right)
  const bidPathPoints = bidPoints.map((bp, i) => {
    const x = midX - ((i + 1) / bidPoints.length) * (chartWidth / 2);
    const y = padding.top + chartHeight - (bp.cumAmount / maxCum) * chartHeight;
    return `${x},${y}`;
  });

  const bidSvgPath = bidPoints.length > 0 
    ? `M ${midX},${padding.top + chartHeight} L ${midX},${padding.top + chartHeight - (bidPoints[0].cumAmount / maxCum) * chartHeight} ` +
      bidPathPoints.map(p => `L ${p}`).join(' ') +
      ` L ${padding.left},${padding.top + chartHeight} Z`
    : '';

  const askPathPoints = askPoints.map((ap, i) => {
    const x = midX + ((i + 1) / askPoints.length) * (chartWidth / 2);
    const y = padding.top + chartHeight - (ap.cumAmount / maxCum) * chartHeight;
    return `${x},${y}`;
  });

  const askSvgPath = askPoints.length > 0
    ? `M ${midX},${padding.top + chartHeight} L ${midX},${padding.top + chartHeight - (askPoints[0].cumAmount / maxCum) * chartHeight} ` +
      askPathPoints.map(p => `L ${p}`).join(' ') +
      ` L ${width - padding.right},${padding.top + chartHeight} Z`
    : '';

  return (
    <div className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl p-4 text-slate-200 flex flex-col shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/70">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-300">Live Order Book &amp; Depth Wall</h3>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="text-slate-400">Spread: <strong className="text-slate-200">${spread.toFixed(3)}</strong> ({spreadPercent.toFixed(2)}%)</span>
        </div>
      </div>

      {/* Visual Depth Wall Graphic */}
      <div className="relative w-full my-3 bg-slate-900/40 rounded-xl overflow-hidden border border-slate-800/50">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          <defs>
            <linearGradient id="depthBidGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="depthAskGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={midX} y1={padding.top} x2={midX} y2={padding.top + chartHeight} stroke="#334155" strokeDasharray="3 3" />
          
          {/* Bid Area (Green) */}
          {bidSvgPath && (
            <path d={bidSvgPath} fill="url(#depthBidGrad)" stroke="#10b981" strokeWidth="1.5" />
          )}

          {/* Ask Area (Red) */}
          {askSvgPath && (
            <path d={askSvgPath} fill="url(#depthAskGrad)" stroke="#f43f5e" strokeWidth="1.5" />
          )}

          {/* Center Mid Price Marker */}
          <circle cx={midX} cy={padding.top + chartHeight} r="4" fill="#38bdf8" />
          <text x={midX} y={height - 6} fill="#38bdf8" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
            ${coin.currentPrice.toFixed(2)} (Mid)
          </text>
          <text x={padding.left + 5} y={height - 6} fill="#10b981" fontSize="9" fontWeight="bold" fontFamily="monospace">
            BIDS (BUY)
          </text>
          <text x={width - padding.right - 5} y={height - 6} fill="#f43f5e" fontSize="9" fontWeight="bold" textAnchor="end" fontFamily="monospace">
            ASKS (SELL)
          </text>
        </svg>
      </div>

      {/* Tabular Order Book Matrix */}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono mt-1">
        {/* Bids Table */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-slate-400 font-bold px-1.5 pb-1 border-b border-slate-800">
            <span>BID ($)</span>
            <span>SIZE ({coin.symbol})</span>
            <span>TOTAL</span>
          </div>
          {bids.slice(0, 6).map((b, i) => (
            <div
              key={i}
              onClick={() => onQuickOrderSelect?.(b.price, b.amount)}
              className="relative flex justify-between items-center px-1.5 py-0.5 rounded hover:bg-emerald-500/10 cursor-pointer overflow-hidden transition-all"
            >
              <div
                className="absolute top-0 right-0 bottom-0 bg-emerald-500/15 pointer-events-none"
                style={{ width: `${b.depthPercent}%` }}
              />
              <span className="text-emerald-400 font-bold relative z-10">${b.price.toFixed(2)}</span>
              <span className="text-slate-300 relative z-10">{b.amount.toFixed(2)}</span>
              <span className="text-slate-400 text-[10px] relative z-10">${b.total.toFixed(0)}</span>
            </div>
          ))}
        </div>

        {/* Asks Table */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-slate-400 font-bold px-1.5 pb-1 border-b border-slate-800">
            <span>ASK ($)</span>
            <span>SIZE ({coin.symbol})</span>
            <span>TOTAL</span>
          </div>
          {asks.slice(0, 6).map((a, i) => (
            <div
              key={i}
              onClick={() => onQuickOrderSelect?.(a.price, a.amount)}
              className="relative flex justify-between items-center px-1.5 py-0.5 rounded hover:bg-rose-500/10 cursor-pointer overflow-hidden transition-all"
            >
              <div
                className="absolute top-0 left-0 bottom-0 bg-rose-500/15 pointer-events-none"
                style={{ width: `${a.depthPercent}%` }}
              />
              <span className="text-rose-400 font-bold relative z-10">${a.price.toFixed(2)}</span>
              <span className="text-slate-300 relative z-10">{a.amount.toFixed(2)}</span>
              <span className="text-slate-400 text-[10px] relative z-10">${a.total.toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
