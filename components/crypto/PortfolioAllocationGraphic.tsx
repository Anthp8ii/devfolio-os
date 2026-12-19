import React from 'react';
import { UserHolding, CryptoCoin } from '../../lib/cryptoMarketService';
import { Wallet, TrendingUp, Sparkles, Building, ArrowUpRight, ArrowDownRight, PieChart } from 'lucide-react';

interface PortfolioAllocationGraphicProps {
  holdings: UserHolding[];
  coins: CryptoCoin[];
  cashBalance: number;
  pointsBalance: number;
  onOpenCashoutModal: (holding?: UserHolding) => void;
}

export const PortfolioAllocationGraphic: React.FC<PortfolioAllocationGraphicProps> = ({
  holdings,
  coins,
  cashBalance,
  pointsBalance,
  onOpenCashoutModal
}) => {
  // Calculate total values
  const coinValues = holdings.map(h => {
    const coin = coins.find(c => c.symbol === h.coinSymbol);
    const price = coin ? coin.currentPrice : h.avgBuyPriceUsd;
    const valueUsd = h.amount * price;
    const costBasis = h.totalInvestedUsd;
    const unrealizedPnl = valueUsd - costBasis;
    const unrealizedPnlPercent = costBasis > 0 ? (unrealizedPnl / costBasis) * 100 : 0;
    return {
      ...h,
      currentPrice: price,
      valueUsd,
      unrealizedPnl,
      unrealizedPnlPercent,
      color: coin?.accentColor || '#6366f1'
    };
  });

  const totalCryptoValueUsd = coinValues.reduce((sum, c) => sum + c.valueUsd, 0);
  const pointsValueUsd = pointsBalance / 100; // 100 PTS = $1.00 USD
  const totalPortfolioValueUsd = totalCryptoValueUsd + cashBalance + pointsValueUsd;

  const totalCostBasis = holdings.reduce((sum, h) => sum + h.totalInvestedUsd, 0);
  const totalUnrealizedPnl = totalCryptoValueUsd - totalCostBasis;
  const totalUnrealizedPercent = totalCostBasis > 0 ? (totalUnrealizedPnl / totalCostBasis) * 100 : 0;
  const totalRealizedPnl = holdings.reduce((sum, h) => sum + (h.realizedPnlUsd || 0), 0);

  // Donut slices
  const segments = [
    ...coinValues.filter(c => c.valueUsd > 0).map(c => ({
      name: c.coinSymbol,
      value: c.valueUsd,
      pct: totalPortfolioValueUsd > 0 ? (c.valueUsd / totalPortfolioValueUsd) * 100 : 0,
      color: c.color
    })),
    {
      name: 'USD Cash',
      value: cashBalance,
      pct: totalPortfolioValueUsd > 0 ? (cashBalance / totalPortfolioValueUsd) * 100 : 0,
      color: '#10b981'
    },
    {
      name: 'Store Points',
      value: pointsValueUsd,
      pct: totalPortfolioValueUsd > 0 ? (pointsValueUsd / totalPortfolioValueUsd) * 100 : 0,
      color: '#f59e0b'
    }
  ].filter(s => s.value > 0);

  // SVG Donut Path calculations
  let accumulatedAngle = 0;
  const radius = 64;
  const innerRadius = 46;
  const cx = 80;
  const cy = 80;

  const donutSlices = segments.map((seg) => {
    const angle = (seg.pct / 100) * 360;
    const startAngle = accumulatedAngle;
    const endAngle = accumulatedAngle + angle;
    accumulatedAngle += angle;

    const startRad = ((startAngle - 90) * Math.PI) / 180;
    const endRad = ((endAngle - 90) * Math.PI) / 180;

    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);

    const ix1 = cx + innerRadius * Math.cos(startRad);
    const iy1 = cy + innerRadius * Math.sin(startRad);
    const ix2 = cx + innerRadius * Math.cos(endRad);
    const iy2 = cy + innerRadius * Math.sin(endRad);

    const largeArc = angle > 180 ? 1 : 0;

    const pathData = `
      M ${x1} ${y1}
      A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}
      L ${ix2} ${iy2}
      A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix1} ${iy1}
      Z
    `;

    return {
      ...seg,
      pathData
    };
  });

  return (
    <div className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl p-4 sm:p-5 text-slate-100 shadow-xl flex flex-col justify-between">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/70">
        <div className="flex items-center gap-2">
          <PieChart className="w-4 h-4 text-indigo-400" />
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-300">Portfolio Allocation &amp; Performance</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenCashoutModal()}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/30 transition-all cursor-pointer"
          >
            <Building className="w-3.5 h-3.5" />
            <span>Cashout to Bank / Points</span>
          </button>
        </div>
      </div>

      {/* Main Stats and Donut Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 my-3 items-center">
        {/* Total Value & PnL Block */}
        <div className="md:col-span-5 space-y-3">
          <div>
            <span className="text-[11px] font-mono text-slate-400 uppercase">Total Portfolio Net Worth</span>
            <div className="text-2xl sm:text-3xl font-black font-mono text-white tracking-tight mt-0.5">
              ${totalPortfolioValueUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Unrealized PnL</span>
              <div className={`flex items-center gap-1 font-bold mt-0.5 ${totalUnrealizedPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {totalUnrealizedPnl >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                <span>${Math.abs(totalUnrealizedPnl).toFixed(2)}</span>
                <span className="text-[10px] opacity-80">({totalUnrealizedPercent >= 0 ? '+' : ''}{totalUnrealizedPercent.toFixed(1)}%)</span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Realized Profit</span>
              <div className="font-bold text-indigo-300 mt-0.5">
                +${totalRealizedPnl.toFixed(2)} USD
              </div>
            </div>
          </div>

          {/* Quick Cash/Points Readout */}
          <div className="flex items-center justify-between text-[11px] font-mono p-2 rounded-xl bg-indigo-950/20 border border-indigo-900/40 text-slate-300">
            <div className="flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cash: <strong>${cashBalance.toFixed(2)}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Points: <strong>{pointsBalance.toLocaleString()} PTS</strong></span>
            </div>
          </div>
        </div>

        {/* Donut Graphic Visualizer */}
        <div className="md:col-span-3 flex flex-col items-center justify-center">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg viewBox="0 0 160 160" className="w-full h-full transform -rotate-90">
              {donutSlices.map((slice, idx) => (
                <path
                  key={idx}
                  d={slice.pathData}
                  fill={slice.color}
                  stroke="#020617"
                  strokeWidth="2"
                  className="transition-all duration-300 hover:opacity-80"
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-[10px] font-mono text-slate-400">HOLDINGS</span>
              <span className="text-xs font-black font-mono text-slate-100">{segments.length} ASSETS</span>
            </div>
          </div>
        </div>

        {/* Asset Breakdown Legend */}
        <div className="md:col-span-4 space-y-1.5 max-h-40 overflow-y-auto pr-1">
          {segments.map((seg, i) => (
            <div key={i} className="flex items-center justify-between text-[11px] font-mono px-2 py-1 rounded bg-slate-900/60 border border-slate-800/60">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="text-slate-300 font-bold">{seg.name}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-100 font-bold">${seg.value.toFixed(2)}</span>
                <span className="text-slate-400 text-[10px] ml-1">({seg.pct.toFixed(0)}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
