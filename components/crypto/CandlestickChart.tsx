import React, { useRef, useState, useEffect } from 'react';
import { CandleData, CryptoCoin } from '../../lib/cryptoMarketService';

interface CandlestickChartProps {
  coin: CryptoCoin;
  candles: CandleData[];
  timeframe: '1m' | '5m' | '15m' | '1h' | '1D' | '1W';
  onTimeframeChange: (tf: '1m' | '5m' | '15m' | '1h' | '1D' | '1W') => void;
  showIndicators: {
    ma20: boolean;
    ma50: boolean;
    bollinger: boolean;
    volume: boolean;
  };
  onToggleIndicator: (key: 'ma20' | 'ma50' | 'bollinger' | 'volume') => void;
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  coin,
  candles,
  timeframe,
  onTimeframeChange,
  showIndicators,
  onToggleIndicator,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 420 });
  const [hoveredCandle, setHoveredCandle] = useState<CandleData | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: Math.max(360, Math.min(480, containerRef.current.clientHeight || 420)),
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  if (!candles || candles.length === 0) {
    return (
      <div className="w-full h-80 flex items-center justify-center bg-slate-900/50 rounded-2xl border border-slate-800 text-slate-400 text-sm">
        Loading live market ticks...
      </div>
    );
  }

  const { width, height } = dimensions;
  const padding = { top: 20, right: 60, bottom: 65, left: 16 };
  const chartWidth = width - padding.left - padding.right;
  const mainHeight = height - padding.top - padding.bottom - (showIndicators.volume ? 60 : 0);
  const volumeHeight = showIndicators.volume ? 50 : 0;
  const volumeTop = padding.top + mainHeight + 12;

  // Min and Max prices with margin
  const minPrice = Math.min(...candles.map(c => Math.min(c.low, showIndicators.bollinger && c.lowerBand ? c.lowerBand : c.low)));
  const maxPrice = Math.max(...candles.map(c => Math.max(c.high, showIndicators.bollinger && c.upperBand ? c.upperBand : c.high)));
  const priceRange = Math.max(0.01, maxPrice - minPrice);
  const bufferedMin = Math.max(0.001, minPrice - priceRange * 0.05);
  const bufferedMax = maxPrice + priceRange * 0.05;
  const bufferedRange = bufferedMax - bufferedMin;

  const maxVolume = Math.max(1, ...candles.map(c => c.volume));

  const getX = (index: number) => padding.left + (index / (candles.length - 1)) * chartWidth;
  const getY = (price: number) => padding.top + mainHeight - ((price - bufferedMin) / bufferedRange) * mainHeight;
  const getVolY = (vol: number) => volumeTop + volumeHeight - (vol / maxVolume) * volumeHeight;

  const candleWidth = Math.max(2, Math.min(14, (chartWidth / candles.length) * 0.7));

  // Generate price grid ticks (5 horizontal lines)
  const priceTicks = [0, 0.25, 0.5, 0.75, 1].map(pct => {
    const val = bufferedMin + pct * bufferedRange;
    return { val, y: getY(val) };
  });

  // Active candle for HUD (hovered or last)
  const activeCandle = hoveredCandle || candles[candles.length - 1];
  const isUp = activeCandle ? activeCandle.close >= activeCandle.open : true;

  return (
    <div ref={containerRef} className="relative w-full rounded-2xl bg-slate-950 border border-slate-800/80 p-3 sm:p-4 text-slate-100 overflow-hidden shadow-2xl flex flex-col select-none">
      {/* Top Chart Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/60 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            {(['1m', '5m', '15m', '1h', '1D', '1W'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => onTimeframeChange(tf)}
                className={`px-2.5 py-1 rounded-lg font-bold font-mono transition-all text-[11px] cursor-pointer ${
                  timeframe === tf
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Indicator toggles */}
          <div className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800/80 text-[11px]">
            <button
              onClick={() => onToggleIndicator('ma20')}
              className={`px-2 py-0.5 rounded font-mono transition-all ${
                showIndicators.ma20 ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-bold' : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              MA20
            </button>
            <button
              onClick={() => onToggleIndicator('ma50')}
              className={`px-2 py-0.5 rounded font-mono transition-all ${
                showIndicators.ma50 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold' : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              MA50
            </button>
            <button
              onClick={() => onToggleIndicator('bollinger')}
              className={`px-2 py-0.5 rounded font-mono transition-all ${
                showIndicators.bollinger ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-bold' : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              BOLL
            </button>
            <button
              onClick={() => onToggleIndicator('volume')}
              className={`px-2 py-0.5 rounded font-mono transition-all ${
                showIndicators.volume ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold' : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              VOL
            </button>
          </div>
        </div>

        {/* OHLC Bar HUD Display */}
        {activeCandle && (
          <div className="flex items-center gap-2 sm:gap-4 font-mono text-[11px] overflow-x-auto">
            <span className="text-slate-400">O: <strong className="text-slate-200">${activeCandle.open.toFixed(2)}</strong></span>
            <span className="text-slate-400">H: <strong className="text-emerald-400">${activeCandle.high.toFixed(2)}</strong></span>
            <span className="text-slate-400">L: <strong className="text-rose-400">${activeCandle.low.toFixed(2)}</strong></span>
            <span className="text-slate-400">C: <strong className={isUp ? 'text-emerald-400' : 'text-rose-400'}>${activeCandle.close.toFixed(2)}</strong></span>
            <span className="text-slate-400 hidden sm:inline">Vol: <strong className="text-indigo-300">{activeCandle.volume.toLocaleString()}</strong></span>
          </div>
        )}
      </div>

      {/* Main SVG / Canvas Graphic Chart */}
      <div className="relative flex-1 w-full mt-2 cursor-crosshair">
        <svg
          width={width}
          height={height}
          className="w-full h-full overflow-visible"
          onMouseMove={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            setMousePos({ x: mouseX, y: mouseY });

            const adjustedX = mouseX - padding.left;
            const rawIndex = Math.round((adjustedX / chartWidth) * (candles.length - 1));
            const clampedIndex = Math.max(0, Math.min(candles.length - 1, rawIndex));
            setHoveredCandle(candles[clampedIndex]);
          }}
          onMouseLeave={() => {
            setHoveredCandle(null);
            setMousePos(null);
          }}
        >
          <defs>
            <linearGradient id="bollingerGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="bullVolGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="bearVolGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {priceTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={padding.left}
                y1={tick.y}
                x2={width - padding.right}
                y2={tick.y}
                stroke="#1e293b"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={width - padding.right + 8}
                y={tick.y + 4}
                fill="#64748b"
                fontSize="10"
                fontFamily="monospace"
              >
                ${tick.val.toFixed(2)}
              </text>
            </g>
          ))}

          {/* Bollinger Bands Area */}
          {showIndicators.bollinger && (
            <path
              d={
                candles.map((c, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(c.upperBand || c.high)}`).join(' ') +
                ' ' +
                candles
                  .slice()
                  .reverse()
                  .map((c, i) => `L ${getX(candles.length - 1 - i)} ${getY(c.lowerBand || c.low)}`)
                  .join(' ') +
                ' Z'
              }
              fill="url(#bollingerGrad)"
              stroke="#6366f1"
              strokeWidth="0.75"
              strokeDasharray="2 2"
              opacity="0.6"
            />
          )}

          {/* MA 20 Line (Cyan) */}
          {showIndicators.ma20 && (
            <path
              d={candles.map((c, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(c.ma20 || c.close)}`).join(' ')}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="1.5"
              opacity="0.85"
            />
          )}

          {/* MA 50 Line (Amber) */}
          {showIndicators.ma50 && (
            <path
              d={candles.map((c, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(c.ma50 || c.close)}`).join(' ')}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="1.5"
              opacity="0.8"
            />
          )}

          {/* Candlesticks Rendering */}
          {candles.map((c, i) => {
            const x = getX(i);
            const isGreen = c.close >= c.open;
            const topBody = getY(Math.max(c.open, c.close));
            const bottomBody = getY(Math.min(c.open, c.close));
            const bodyHeight = Math.max(2, bottomBody - topBody);
            const highY = getY(c.high);
            const lowY = getY(c.low);

            const strokeColor = isGreen ? '#10b981' : '#f43f5e';
            const fillColor = isGreen ? '#10b981' : '#f43f5e';

            return (
              <g key={i} className="transition-all duration-75">
                {/* Wick */}
                <line
                  x1={x}
                  y1={highY}
                  x2={x}
                  y2={lowY}
                  stroke={strokeColor}
                  strokeWidth="1.2"
                />
                {/* Candle Body */}
                <rect
                  x={x - candleWidth / 2}
                  y={topBody}
                  width={candleWidth}
                  height={bodyHeight}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth="0.5"
                  rx="1"
                />

                {/* Volume bar at bottom */}
                {showIndicators.volume && (
                  <rect
                    x={x - candleWidth / 2}
                    y={getVolY(c.volume)}
                    width={candleWidth}
                    height={Math.max(1, volumeTop + volumeHeight - getVolY(c.volume))}
                    fill={isGreen ? 'url(#bullVolGrad)' : 'url(#bearVolGrad)'}
                    rx="1"
                  />
                )}
              </g>
            );
          })}

          {/* Crosshair on hover */}
          {mousePos && (
            <g>
              <line
                x1={mousePos.x}
                y1={padding.top}
                x2={mousePos.x}
                y2={height - padding.bottom + 20}
                stroke="#94a3b8"
                strokeDasharray="3 3"
                strokeWidth="1"
                opacity="0.7"
              />
              <line
                x1={padding.left}
                y1={mousePos.y}
                x2={width - padding.right}
                y2={mousePos.y}
                stroke="#94a3b8"
                strokeDasharray="3 3"
                strokeWidth="1"
                opacity="0.7"
              />
              {/* Dynamic price bubble on right axis */}
              <g transform={`translate(${width - padding.right}, ${Math.max(padding.top + 8, Math.min(height - padding.bottom, mousePos.y))})`}>
                <rect
                  x="0"
                  y="-10"
                  width="56"
                  height="20"
                  fill="#3b82f6"
                  rx="4"
                />
                <text
                  x="6"
                  y="4"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  ${(bufferedMin + ((padding.top + mainHeight - mousePos.y) / mainHeight) * bufferedRange).toFixed(2)}
                </text>
              </g>
            </g>
          )}

          {/* Time axis labels */}
          {candles.filter((_, idx) => idx % Math.max(1, Math.floor(candles.length / 6)) === 0).map((c, i) => (
            <text
              key={i}
              x={getX(candles.indexOf(c))}
              y={height - 12}
              fill="#64748b"
              fontSize="10"
              textAnchor="middle"
              fontFamily="monospace"
            >
              {c.timestampStr}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
};
