import React from 'react';
import { CandleData, CryptoCoin } from '../../lib/cryptoMarketService';
import { Sparkles, BrainCircuit, Activity, Compass, Gauge, AlertCircle, CheckCircle2, TrendingUp, ArrowUpRight } from 'lucide-react';

interface AiTrendWaveformProps {
  coin: CryptoCoin;
  candles: CandleData[];
  isPlusMember?: boolean;
  onOpenSubscriptionModal?: () => void;
}

export const AiTrendWaveform: React.FC<AiTrendWaveformProps> = ({
  coin,
  candles,
  isPlusMember,
  onOpenSubscriptionModal
}) => {
  const width = 600;
  const height = 130;
  const padding = { top: 15, right: 40, bottom: 20, left: 10 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // 1. RSI Waveform points
  const rsiPoints = candles.map((c, i) => {
    const x = padding.left + (i / (candles.length - 1)) * chartWidth;
    const rsiVal = c.rsi || 50;
    const y = padding.top + chartHeight - (rsiVal / 100) * chartHeight;
    return `${x},${y}`;
  });
  const rsiPath = rsiPoints.length > 0 ? `M ${rsiPoints.join(' L ')}` : '';

  // 2. MACD Waveform & Histogram
  const macdValues = candles.map(c => c.macd || 0);
  const maxMacd = Math.max(0.1, ...macdValues.map(Math.abs));
  const macdMidY = padding.top + chartHeight / 2;

  // AI Prediction Target calculation
  const targetGain24h = ((coin.aiTarget24h - coin.currentPrice) / coin.currentPrice) * 100;
  const targetGain7d = ((coin.aiTarget7d - coin.currentPrice) / coin.currentPrice) * 100;

  const getSignalBadgeColor = (signal: string) => {
    switch (signal) {
      case 'STRONG_BUY': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      case 'ACCUMULATE': return 'bg-teal-500/20 text-teal-400 border-teal-500/40';
      case 'HOLD': return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'TAKE_PROFIT': return 'bg-purple-500/20 text-purple-400 border-purple-500/40';
      default: return 'bg-rose-500/20 text-rose-400 border-rose-500/40';
    }
  };

  return (
    <div className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl p-4 text-slate-100 shadow-xl flex flex-col gap-4">
      {/* Top AI Sentinel Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/70">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-indigo-400 animate-pulse" />
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-200">AI Market Sentinel &amp; Predictive Signals</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black font-mono border ${getSignalBadgeColor(coin.aiSignal)}`}>
            SIGNAL: {coin.aiSignal.replace('_', ' ')}
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            Confidence: <strong className="text-cyan-400">{coin.aiConfidence}%</strong>
          </span>
        </div>
      </div>

      {/* 3-Column AI Prediction Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Metric 1: Fear & Greed / Sentiment Index */}
        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400">Market Sentiment</span>
            <Gauge className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="my-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-black font-mono text-white">{coin.sentimentScore}/100</span>
              <span className="text-xs font-bold font-mono text-amber-400 uppercase">{coin.sentimentLabel}</span>
            </div>
            {/* Sentiment Progress Bar */}
            <div className="w-full h-2 bg-slate-800 rounded-full mt-1.5 overflow-hidden flex">
              <div className="h-full bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500" style={{ width: `${coin.sentimentScore}%` }} />
            </div>
          </div>
          <span className="text-[10px] text-slate-400">Derived from on-chain velocity &amp; developer discussions</span>
        </div>

        {/* Metric 2: 24h & 7d Price Target Forecast */}
        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400">Predictive Price Targets</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="grid grid-cols-2 gap-2 my-1 font-mono">
            <div className="bg-slate-950/70 p-2 rounded-lg border border-slate-800/80">
              <span className="text-[9px] text-slate-400 block">24h Target</span>
              <div className="font-bold text-xs text-slate-100">${coin.aiTarget24h.toFixed(2)}</div>
              <span className={`text-[10px] font-bold ${targetGain24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {targetGain24h >= 0 ? '+' : ''}{targetGain24h.toFixed(1)}%
              </span>
            </div>
            <div className="bg-slate-950/70 p-2 rounded-lg border border-slate-800/80">
              <span className="text-[9px] text-slate-400 block">7d Forecast</span>
              <div className="font-bold text-xs text-indigo-300">${coin.aiTarget7d.toFixed(2)}</div>
              <span className={`text-[10px] font-bold ${targetGain7d >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {targetGain7d >= 0 ? '+' : ''}{targetGain7d.toFixed(1)}%
              </span>
            </div>
          </div>
          <span className="text-[10px] text-slate-400">Monte Carlo neural regression corridor</span>
        </div>

        {/* Metric 3: Technical Oscillators Snapshot */}
        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400">Oscillator Signals</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="space-y-1.5 my-1 text-xs font-mono">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-[11px]">RSI (14-period):</span>
              <span className={`font-bold ${coin.rsi > 70 ? 'text-rose-400' : coin.rsi < 30 ? 'text-emerald-400' : 'text-cyan-400'}`}>
                {coin.rsi} ({coin.rsi > 70 ? 'Overbought' : coin.rsi < 30 ? 'Oversold' : 'Neutral'})
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-[11px]">MACD Trigger:</span>
              <span className={`font-bold ${coin.macdSignal === 'BULLISH_CROSS' ? 'text-emerald-400' : 'text-slate-300'}`}>
                {coin.macdSignal}
              </span>
            </div>
          </div>
          <span className="text-[10px] text-slate-400">Multi-timeframe momentum alignment</span>
        </div>
      </div>

      {/* RSI and MACD Live Waveform Pane */}
      <div className="relative w-full bg-slate-900/40 rounded-xl p-2 border border-slate-800/60">
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 px-2 pb-1">
          <span>RSI &amp; MOMENTUM WAVEFORM</span>
          <span className="text-purple-400">Overbought: 70 | Oversold: 30</span>
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-24 overflow-visible">
          {/* Overbought / Oversold zones */}
          <line x1={padding.left} y1={padding.top + chartHeight * 0.3} x2={width - padding.right} y2={padding.top + chartHeight * 0.3} stroke="#f43f5e" strokeDasharray="3 3" strokeWidth="0.8" opacity="0.6" />
          <line x1={padding.left} y1={padding.top + chartHeight * 0.7} x2={width - padding.right} y2={padding.top + chartHeight * 0.7} stroke="#10b981" strokeDasharray="3 3" strokeWidth="0.8" opacity="0.6" />

          {/* MACD Bars */}
          {candles.map((c, i) => {
            const x = padding.left + (i / (candles.length - 1)) * chartWidth;
            const hist = c.macdHist || 0;
            const barHeight = Math.min(24, Math.abs((hist / maxMacd) * 20));
            const y = hist >= 0 ? macdMidY - barHeight : macdMidY;
            return (
              <rect
                key={i}
                x={x - 2}
                y={y}
                width="4"
                height={Math.max(1, barHeight)}
                fill={hist >= 0 ? '#10b981' : '#f43f5e'}
                opacity="0.3"
              />
            );
          })}

          {/* RSI Path Waveform */}
          {rsiPath && (
            <path
              d={rsiPath}
              fill="none"
              stroke="#a855f7"
              strokeWidth="2"
            />
          )}

          {/* AI Predictive Corridor Extension */}
          {candles.length > 0 && (
            <g>
              <circle
                cx={padding.left + chartWidth}
                cy={padding.top + chartHeight - ((coin.rsi || 50) / 100) * chartHeight}
                r="4"
                fill="#38bdf8"
                className="animate-ping"
              />
              <circle
                cx={padding.left + chartWidth}
                cy={padding.top + chartHeight - ((coin.rsi || 50) / 100) * chartHeight}
                r="3"
                fill="#38bdf8"
              />
            </g>
          )}

          <text x={width - padding.right + 4} y={padding.top + chartHeight * 0.3 + 3} fill="#f43f5e" fontSize="9" fontFamily="monospace">70</text>
          <text x={width - padding.right + 4} y={padding.top + chartHeight * 0.7 + 3} fill="#10b981" fontSize="9" fontFamily="monospace">30</text>
        </svg>
      </div>

      {/* JINCX IO+ Exclusive Signal Banner */}
      {!isPlusMember && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-purple-500/10 border border-amber-500/30 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-slate-300">
              Upgrade to <strong className="text-amber-400">JINCX IO+</strong> for 0% trading fees, neural breakout webhooks, and unlimited cashouts.
            </span>
          </div>
          <button
            onClick={onOpenSubscriptionModal}
            className="px-3 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer whitespace-nowrap"
          >
            Unlock IO+
          </button>
        </div>
      )}
    </div>
  );
};
