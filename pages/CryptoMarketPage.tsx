import React, { useState, useEffect, useContext } from 'react';
import { 
  CryptoCoin, 
  CandleData, 
  OrderBook, 
  UserHolding, 
  CryptoTrade, 
  INITIAL_COINS, 
  generateHistoricalCandles, 
  generateOrderBook, 
  getUserCryptoHoldings, 
  getUserCryptoTrades 
} from '../lib/cryptoMarketService';
import { CandlestickChart } from '../components/crypto/CandlestickChart';
import { MarketDepthChart } from '../components/crypto/MarketDepthChart';
import { PortfolioAllocationGraphic } from '../components/crypto/PortfolioAllocationGraphic';
import { AiTrendWaveform } from '../components/crypto/AiTrendWaveform';
import { CryptoTradePanel } from '../components/crypto/CryptoTradePanel';
import { CryptoCashoutModal } from '../components/crypto/CryptoCashoutModal';
import { UserWallet, getUserWallet } from '../lib/paymentService';
import { GamificationState, getGamificationState } from '../lib/gamification';
import { UserSubscription, getUserSubscription, isUserJincxPlus } from '../lib/subscriptionService';
import { AuthContext, NavigationContext } from '../App';
import { 
  TrendingUp, 
  TrendingDown, 
  Sparkles, 
  Building, 
  ShieldCheck, 
  BrainCircuit, 
  Wallet, 
  History, 
  Zap, 
  Award, 
  RefreshCw, 
  Layers, 
  Crown, 
  ArrowUpRight, 
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import { JincxTooltip } from '../components/JincxTooltip';

interface CryptoMarketPageProps {
  onOpenSubscriptionModal?: () => void;
  isCompact?: boolean;
}

export const CryptoMarketPage: React.FC<CryptoMarketPageProps> = ({ onOpenSubscriptionModal, isCompact = false }) => {
  const authContext = useContext(AuthContext);
  const navContext = useContext(NavigationContext);

  const uid = authContext?.user?.sub || 'guest_dev_user';
  const userName = authContext?.user?.name || 'Trader';
  const userEmail = authContext?.user?.email || 'trader@jincx.io';

  const [coins, setCoins] = useState<CryptoCoin[]>(INITIAL_COINS);
  const [selectedCoinSymbol, setSelectedCoinSymbol] = useState<string>('JNCX');
  const [timeframe, setTimeframe] = useState<'1m' | '5m' | '15m' | '1h' | '1D' | '1W'>('15m');
  const [candles, setCandles] = useState<CandleData[]>([]);
  const [orderBook, setOrderBook] = useState<OrderBook>(generateOrderBook(44.82));
  const [holdings, setHoldings] = useState<UserHolding[]>([]);
  const [trades, setTrades] = useState<CryptoTrade[]>([]);
  const [wallet, setWallet] = useState<UserWallet>({
    uid,
    cashBalance: 250.00,
    pendingPayout: 0,
    totalEarned: 650.00,
    totalWithdrawn: 400.00,
    bankAccounts: [],
    payoutPreference: 'ach',
    updatedAt: new Date().toISOString()
  });
  const [gameState, setGameState] = useState<GamificationState>({
    xp: 2500,
    level: 3,
    levelTitle: 'Senior Fullstack Specialist',
    levelCode: 'L3-SENIOR',
    points: 15400,
    totalPointsEarned: 22000,
    pointsSpent: 6600,
    nextLevelXp: 5000,
    currentLevelBaseXp: 2000,
    progressPercent: 50,
    streak: 4,
    postsCount: 5,
    commentsCount: 12,
    upvotesGiven: 20,
    upvotesReceived: 15,
    aiInteractionsCount: 8,
    pollsVotedCount: 3,
    codeSnippetsCount: 4,
    ordersCount: 1,
    badges: [],
    specializationTrack: 'hybrid'
  });
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [isCashoutModalOpen, setIsCashoutModalOpen] = useState(false);
  const [selectedHoldingForCashout, setSelectedHoldingForCashout] = useState<UserHolding | null>(null);

  const [indicators, setIndicators] = useState({
    ma20: true,
    ma50: true,
    bollinger: true,
    volume: true
  });

  const [activeTab, setActiveTab] = useState<'chart' | 'orderbook' | 'portfolio' | 'predictions' | 'trades'>('chart');

  // Load User Data
  const refreshUserData = async () => {
    const userHoldings = await getUserCryptoHoldings(uid);
    setHoldings(userHoldings);

    const userTrades = await getUserCryptoTrades(uid);
    setTrades(userTrades);

    const userWallet = await getUserWallet(uid);
    setWallet(userWallet);

    const gState = await getGamificationState(uid);
    setGameState(gState);

    const sub = await getUserSubscription(uid);
    setSubscription(sub);
  };

  useEffect(() => {
    refreshUserData();

    const handleHoldingsUpdate = () => refreshUserData();
    const handleSubUpdate = () => refreshUserData();
    const handleWalletUpdate = () => refreshUserData();

    window.addEventListener('jincx_crypto_holdings_updated', handleHoldingsUpdate);
    window.addEventListener('jincx_subscription_updated', handleSubUpdate);
    window.addEventListener('jincx_wallet_updated', handleWalletUpdate);
    window.addEventListener('jincx_points_updated', handleHoldingsUpdate);

    return () => {
      window.removeEventListener('jincx_crypto_holdings_updated', handleHoldingsUpdate);
      window.removeEventListener('jincx_subscription_updated', handleSubUpdate);
      window.removeEventListener('jincx_wallet_updated', handleWalletUpdate);
      window.removeEventListener('jincx_points_updated', handleHoldingsUpdate);
    };
  }, [uid]);

  const activeCoin = coins.find(c => c.symbol === selectedCoinSymbol) || coins[0];

  // Initialize and tick live candles
  useEffect(() => {
    const initialCandles = generateHistoricalCandles(activeCoin, timeframe, 50);
    setCandles(initialCandles);
    setOrderBook(generateOrderBook(activeCoin.currentPrice));

    // Live algorithmic tick streamer (simulate real-time market oscillations)
    const tickInterval = setInterval(() => {
      setCoins(prevCoins => {
        return prevCoins.map(coin => {
          if (coin.symbol === selectedCoinSymbol) {
            const volatility = coin.symbol === 'JNCX-AI' ? 0.0035 : 0.0018;
            const delta = (Math.random() - 0.49) * volatility * coin.currentPrice;
            const newPrice = Number(Math.max(0.1, coin.currentPrice + delta).toFixed(2));
            const changeAmount = newPrice - coin.basePrice;
            const changePct = Number(((changeAmount / coin.basePrice) * 100).toFixed(2));
            return {
              ...coin,
              currentPrice: newPrice,
              change24h: changePct,
              change24hAmount: Number(changeAmount.toFixed(2)),
              high24h: Math.max(coin.high24h, newPrice),
              low24h: Math.min(coin.low24h, newPrice)
            };
          }
          return coin;
        });
      });

      // Update last candle
      setCandles(prevCandles => {
        if (!prevCandles || prevCandles.length === 0) return prevCandles;
        const last = { ...prevCandles[prevCandles.length - 1] };
        const priceJitter = (Math.random() - 0.48) * 0.15;
        const updatedClose = Number(Math.max(0.1, last.close + priceJitter).toFixed(2));
        last.close = updatedClose;
        last.high = Math.max(last.high, updatedClose);
        last.low = Math.min(last.low, updatedClose);
        last.volume += Math.floor(Math.random() * 8 + 1);

        return [...prevCandles.slice(0, prevCandles.length - 1), last];
      });

      // Subtle order book drift
      setOrderBook(generateOrderBook(activeCoin.currentPrice));
    }, 2500);

    return () => clearInterval(tickInterval);
  }, [selectedCoinSymbol, timeframe]);

  const toggleIndicator = (key: 'ma20' | 'ma50' | 'bollinger' | 'volume') => {
    setIndicators(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const isPlus = !!subscription && subscription.status === 'active';
  const currentHolding = holdings.find(h => h.coinSymbol === activeCoin.symbol);

  return (
    <div className={`w-full max-w-7xl mx-auto transition-all ${
      isCompact ? 'p-2 sm:p-3 space-y-3' : 'min-h-screen bg-[var(--bg-primary)] text-slate-100 p-3 sm:p-6 space-y-5'
    }`}>
      {/* Top Banner: JINCX IO+ Subscriber Perks / Upgrade Callout */}
      {!isCompact ? (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/20 p-4 sm:p-5 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1 z-10">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center gap-1">
                <Zap className="w-3 h-3 text-indigo-400" /> JINCX IO CRYPTO EXCHANGE
              </span>
              {isPlus ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                  <Crown className="w-3 h-3 text-amber-400" /> JINCX IO+ {subscription?.tier} ACTIVE
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-800 text-slate-400">
                  STANDARD TRADER
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Simulated Token Market &amp; Algorithmic Exchange
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl">
              Trade sovereign JINCX ecosystem tokens with real-time order matching, AI predictive signals, and instant cash-outs to <strong className="text-amber-400">Store Points</strong> or your <strong className="text-emerald-400">Bank Account</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 z-10 w-full md:w-auto">
            <button
              onClick={() => {
                setSelectedHoldingForCashout(null);
                setIsCashoutModalOpen(true);
              }}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-900/30 transition-all cursor-pointer whitespace-nowrap"
            >
              <Building className="w-4 h-4" />
              <span>Cashout Trades</span>
            </button>

            {!isPlus && (
              <button
                onClick={onOpenSubscriptionModal}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-900/30 transition-all cursor-pointer whitespace-nowrap"
              >
                <Crown className="w-4 h-4" />
                <span>Get JINCX IO+</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="font-mono font-bold text-white text-[11px]">JINCX TOKEN EXCHANGE</span>
            {isPlus && <span className="text-[9px] text-amber-400 font-bold">⭐ IO+ ACTIVE</span>}
          </div>
          <button
            onClick={() => {
              setSelectedHoldingForCashout(null);
              setIsCashoutModalOpen(true);
            }}
            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold transition-colors"
          >
            Cashout
          </button>
        </div>
      )}

      {/* Real-Time Coin Ticker Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {coins.map(coin => {
          const isSelected = coin.symbol === selectedCoinSymbol;
          const isGain = coin.change24h >= 0;
          return (
            <button
              key={coin.symbol}
              onClick={() => setSelectedCoinSymbol(coin.symbol)}
              className={`p-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900 border-indigo-500 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500'
                  : 'bg-slate-950/80 border-slate-800/80 hover:bg-slate-900/50 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{coin.icon}</span>
                  <div>
                    <span className="font-mono font-black text-sm text-white">{coin.symbol}</span>
                    <span className="block text-[10px] text-slate-400 truncate max-w-[90px]">{coin.name}</span>
                  </div>
                </div>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isGain ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                }`}>
                  {isGain ? '+' : ''}{coin.change24h}%
                </span>
              </div>

              <div className="mt-2 flex items-baseline justify-between font-mono">
                <span className="text-base font-black text-white">${coin.currentPrice.toFixed(2)}</span>
                <span className="text-[10px] text-slate-400">Vol: ${(coin.volume24h / 1000000).toFixed(1)}M</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Coin Header Metric Bar */}
      <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-4 font-mono">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{activeCoin.icon}</span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white">{activeCoin.symbol} / USD</h2>
              <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {activeCoin.category}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{activeCoin.description}</p>
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 block">CURRENT PRICE</span>
            <span className="text-lg font-black text-white">${activeCoin.currentPrice.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">24H CHANGE</span>
            <span className={`font-bold flex items-center gap-0.5 ${activeCoin.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {activeCoin.change24h >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {activeCoin.change24h >= 0 ? '+' : ''}{activeCoin.change24h}% (${activeCoin.change24hAmount >= 0 ? '+' : ''}${activeCoin.change24hAmount.toFixed(2)})
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">24H HIGH / LOW</span>
            <span className="text-slate-200">
              <strong className="text-emerald-400">${activeCoin.high24h.toFixed(2)}</strong> / <strong className="text-rose-400">${activeCoin.low24h.toFixed(2)}</strong>
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">24H VOLUME</span>
            <span className="text-slate-200">${activeCoin.volume24h.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">MARKET CAP</span>
            <span className="text-slate-200">${(activeCoin.marketCap / 1000000).toFixed(1)}M USD</span>
          </div>
        </div>
      </div>

      {/* Main Trading Stage: Chart + Order Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: Graphic Charts & Multi-Tab Panes */}
        <div className="lg:col-span-8 space-y-4">
          {/* Chart View Switcher */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            {[
              { id: 'chart', label: 'Candlestick OHLC', icon: <TrendingUp className="w-3.5 h-3.5" /> },
              { id: 'orderbook', label: 'Depth Wall & Order Book', icon: <Layers className="w-3.5 h-3.5" /> },
              { id: 'predictions', label: 'AI Market Sentinel', icon: <BrainCircuit className="w-3.5 h-3.5" /> },
              { id: 'portfolio', label: 'Portfolio Net Worth', icon: <Wallet className="w-3.5 h-3.5" /> },
              { id: 'trades', label: 'Trade History', icon: <History className="w-3.5 h-3.5" /> }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Render Active Chart / Graphic */}
          {activeTab === 'chart' && (
            <CandlestickChart
              coin={activeCoin}
              candles={candles}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              showIndicators={indicators}
              onToggleIndicator={toggleIndicator}
            />
          )}

          {activeTab === 'orderbook' && (
            <MarketDepthChart
              coin={activeCoin}
              orderBook={orderBook}
            />
          )}

          {activeTab === 'predictions' && (
            <AiTrendWaveform
              coin={activeCoin}
              candles={candles}
              isPlusMember={isPlus}
              onOpenSubscriptionModal={onOpenSubscriptionModal}
            />
          )}

          {activeTab === 'portfolio' && (
            <PortfolioAllocationGraphic
              holdings={holdings}
              coins={coins}
              cashBalance={wallet.cashBalance}
              pointsBalance={gameState.points}
              onOpenCashoutModal={() => {
                setSelectedHoldingForCashout(null);
                setIsCashoutModalOpen(true);
              }}
            />
          )}

          {activeTab === 'trades' && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 font-mono text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="font-bold text-slate-300 uppercase">Recent Executed Trades &amp; Cashouts</span>
                <button onClick={refreshUserData} className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-[11px]">
                  <RefreshCw className="w-3 h-3" /> Refresh
                </button>
              </div>

              {trades.length === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  No trade transactions executed yet. Use the panel on the right to place your first trade!
                </div>
              ) : (
                <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                  {trades.map(trade => (
                    <div key={trade.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/60">
                      <div className="flex items-center gap-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          trade.tradeType === 'buy'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : trade.tradeType === 'sell'
                            ? 'bg-rose-500/20 text-rose-400'
                            : trade.tradeType === 'cashout_points'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-teal-500/20 text-teal-400'
                        }`}>
                          {trade.tradeType.replace('_', ' ')}
                        </span>
                        <div>
                          <span className="font-bold text-slate-200">
                            {trade.amountCoins} {trade.coinSymbol} @ ${trade.priceUsd.toFixed(2)}
                          </span>
                          <span className="block text-[10px] text-slate-500">
                            {new Date(trade.createdAt).toLocaleTimeString()} • {new Date(trade.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-white">${trade.totalUsd.toFixed(2)} USD</span>
                        {trade.pointsConverted ? (
                          <span className="block text-[10px] text-amber-400">+{trade.pointsConverted.toLocaleString()} PTS</span>
                        ) : trade.payoutRef ? (
                          <span className="block text-[10px] text-emerald-400">Bank Transfer</span>
                        ) : (
                          <span className="block text-[10px] text-slate-500">Fee: ${trade.feeUsd.toFixed(2)}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Secondary 2-Column Visualizer: Portfolio + AI Sentinel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PortfolioAllocationGraphic
              holdings={holdings}
              coins={coins}
              cashBalance={wallet.cashBalance}
              pointsBalance={gameState.points}
              onOpenCashoutModal={() => {
                setSelectedHoldingForCashout(null);
                setIsCashoutModalOpen(true);
              }}
            />
            <AiTrendWaveform
              coin={activeCoin}
              candles={candles}
              isPlusMember={isPlus}
              onOpenSubscriptionModal={onOpenSubscriptionModal}
            />
          </div>
        </div>

        {/* Right 4 Cols: Order Execution Panel & Fast Cashout */}
        <div className="lg:col-span-4 space-y-4">
          <CryptoTradePanel
            coin={activeCoin}
            userUid={uid}
            holding={currentHolding}
            wallet={wallet}
            gameState={gameState}
            onTradeSuccess={refreshUserData}
            onOpenSubscriptionModal={onOpenSubscriptionModal || (() => {})}
            onOpenCashoutModal={() => {
              setSelectedHoldingForCashout(currentHolding || null);
              setIsCashoutModalOpen(true);
            }}
          />

          {/* Order Book Quick Depth */}
          <MarketDepthChart
            coin={activeCoin}
            orderBook={orderBook}
          />
        </div>
      </div>

      {/* Cashout Modal */}
      <CryptoCashoutModal
        isOpen={isCashoutModalOpen}
        onClose={() => setIsCashoutModalOpen(false)}
        holdings={holdings}
        coins={coins}
        selectedHolding={selectedHoldingForCashout}
        userUid={uid}
        userName={userName}
        userEmail={userEmail}
        onSuccess={refreshUserData}
      />
    </div>
  );
};

export default CryptoMarketPage;
