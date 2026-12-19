import React, { useState, useEffect, useContext } from 'react';
import { 
  ShoppingBag, 
  Sparkles, 
  Truck, 
  Settings, 
  Check, 
  X, 
  Plus, 
  Minus, 
  Trash2, 
  ArrowRight, 
  Layers, 
  Zap, 
  Copy, 
  RotateCw, 
  Star,
  Package,
  Tag,
  CreditCard,
  Coins,
  Search,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Key,
  TrendingUp
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  PRODUCTS_CATALOG, 
  StoreProduct, 
  CartItem, 
  StoreOrder, 
  ShippingAddress, 
  placeStoreOrder, 
  fetchUserOrders, 
  getStoreSettings, 
  saveStoreSettings, 
  IntegrationSettings,
  subscribeToStoreProducts,
  checkPrintfulConnection,
  fetchLivePrintfulProducts
} from '../lib/storeService';
import { getGamificationState, claimDailySpinReward, GamificationState, calculateLevel } from '../lib/gamification';
import { AuthContext, NavigationContext } from '../App';
import { JincxTooltip } from '../components/JincxTooltip';
import PointCardsCryptoModal from '../components/PointCardsCryptoModal';
import { getLiveCryptoMarketStats } from '../lib/pointCardService';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const StorePage: React.FC = () => {
  const authContext = useContext(AuthContext);
  const navContext = useContext(NavigationContext);

  // Point Cards & Crypto Modal State
  const [isCryptoModalOpen, setIsCryptoModalOpen] = useState(false);
  const [cryptoModalTab, setCryptoModalTab] = useState<'buy' | 'redeem' | 'terminal' | 'vault'>('buy');
  const [splitPointsApplied, setSplitPointsApplied] = useState<number>(0);
  const [isSplitModeEnabled, setIsSplitModeEnabled] = useState<boolean>(true);

  // Products state (strictly Printful & Printify API items)
  const [products, setProducts] = useState<StoreProduct[]>(() => {
    return PRODUCTS_CATALOG.filter(p => p.provider === 'printful' || p.provider === 'printify');
  });

  // Gamification state & currency preference
  const [gameState, setGameState] = useState<GamificationState | null>(null);
  const [currencyMode, setCurrencyMode] = useState<'points' | 'usd'>('points');

  // Filter & Search
  const [activeCategory, setActiveCategory] = useState<'all' | 'apparel' | 'desk' | 'accessories'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'points-asc' | 'points-desc' | 'rating'>('featured');
  const [providerFilter, setProviderFilter] = useState<'all' | 'printful' | 'printify'>('all');

  // Selected Product for Modal
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('jincx_store_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'address' | 'payment' | 'success'>('address');

  // Shipping Form State
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>(() => {
    try {
      const saved = localStorage.getItem('jincx_shipping_address');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return {
      fullName: authContext?.user?.name || 'Anthony Pate II',
      email: authContext?.user?.email || 'anthonypatejr@gmail.com',
      address1: '742 Evergreen Cyber Way',
      address2: 'Suite 404',
      city: 'San Francisco',
      state: 'CA',
      zip: '94107',
      country: 'United States',
      phone: '+1 (555) 019-2834'
    };
  });

  // Placed Order & Tabs
  const [latestOrder, setLatestOrder] = useState<StoreOrder | null>(null);
  const [ordersHistory, setOrdersHistory] = useState<StoreOrder[]>([]);
  const [activeTab, setActiveTab] = useState<'catalog' | 'orders' | 'integrations'>('catalog');

  // Integration Settings & Printful API Handshake
  const [integrationSettings, setIntegrationSettings] = useState<IntegrationSettings>(getStoreSettings());
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [isSyncingCatalog, setIsSyncingCatalog] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{ printful: boolean; configured: boolean; message?: string } | null>(null);
  const [copiedPayloadId, setCopiedPayloadId] = useState<string | null>(null);

  // Daily Spin & Rewards Modal
  const [isSpinModalOpen, setIsSpinModalOpen] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<number | null>(null);

  // 1. Initial product subscription & live Printful sync check
  useEffect(() => {
    const unsubscribe = subscribeToStoreProducts((updatedProducts) => {
      const apiOnly = updatedProducts.filter(p => p.provider === 'printful' || p.provider === 'printify');
      setProducts(apiOnly);
    });

    // Auto-check Printful status on load
    checkPrintfulConnection().then((status) => {
      if (status.configured) {
        setConnectionStatus({
          printful: status.connected,
          configured: status.configured,
          message: status.message
        });

        if (status.connected) {
          fetchLivePrintfulProducts().then((res) => {
            if (res.success && res.products.length > 0) {
              setProducts(prev => {
                const map = new Map<string, StoreProduct>();
                [...res.products, ...prev].forEach(p => map.set(p.id, p));
                return Array.from(map.values()).filter(p => p.provider === 'printful' || p.provider === 'printify');
              });
            }
          });
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Load Gamification Balance & Orders & Profile Shipping
  const refreshUserStats = async () => {
    const uid = authContext?.user?.sub || 'guest_dev_user';
    const state = await getGamificationState(uid);
    setGameState(state);

    const orders = await fetchUserOrders(uid);
    setOrdersHistory(orders);

    if (authContext?.user?.sub) {
      try {
        const profileSnap = await getDoc(doc(db, 'user_profiles', authContext.user.sub));
        if (profileSnap.exists()) {
          const profileData = profileSnap.data();
          if (profileData.shippingAddress) {
            setShippingAddress(profileData.shippingAddress);
          }
        }
      } catch (err) {
        console.warn('Profile sync fallback in store', err);
      }
    }
  };

  useEffect(() => {
    refreshUserStats();
    const handlePointsUpdate = () => refreshUserStats();
    window.addEventListener('jincx_points_updated', handlePointsUpdate);
    window.addEventListener('devfolio_xp_gained', handlePointsUpdate);

    return () => {
      window.removeEventListener('jincx_points_updated', handlePointsUpdate);
      window.removeEventListener('devfolio_xp_gained', handlePointsUpdate);
    };
  }, [authContext?.user]);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('jincx_store_cart', JSON.stringify(cart));
    } catch (e) {
      console.warn(e);
    }
  }, [cart]);

  // Manual Trigger: Pull Live Printful Catalog
  const handleSyncPrintfulCatalog = async () => {
    setIsSyncingCatalog(true);
    try {
      const status = await checkPrintfulConnection();
      setConnectionStatus({
        printful: status.connected,
        configured: status.configured,
        message: status.message
      });

      if (status.connected) {
        const liveRes = await fetchLivePrintfulProducts();
        if (liveRes.success && liveRes.products.length > 0) {
          setProducts(prev => {
            const map = new Map<string, StoreProduct>();
            [...liveRes.products, ...prev].forEach(p => map.set(p.id, p));
            return Array.from(map.values()).filter(p => p.provider === 'printful' || p.provider === 'printify');
          });
        }
      }
    } catch (err) {
      console.warn('Sync error:', err);
    } finally {
      setIsSyncingCatalog(false);
    }
  };

  // Open modal helper
  const handleOpenProduct = (product: StoreProduct) => {
    setSelectedProduct(product);
    setSelectedColor(product.colors[0]?.name || '');
    setSelectedSize(product.sizes?.[0] || 'L');
    setSelectedImageIndex(0);
  };

  // Add to Cart
  const handleAddToCart = (product: StoreProduct, color: string, size?: string) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(item => 
        item.product.id === product.id && 
        item.selectedColor === color && 
        item.selectedSize === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }
      return [...prev, { product, selectedColor: color, selectedSize: size, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (index: number, delta: number) => {
    setCart(prev => {
      const updated = [...prev];
      const newQty = updated[index].quantity + delta;
      if (newQty <= 0) {
        return updated.filter((_, i) => i !== index);
      }
      updated[index].quantity = newQty;
      return updated;
    });
  };

  const handleRemoveFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const totalCartPoints = cart.reduce((acc, item) => acc + (item.product.pointsPrice * item.quantity), 0);
  const totalCartUsd = cart.reduce((acc, item) => acc + (item.product.usdPrice * item.quantity), 0);

  // Set default split points when cart changes
  useEffect(() => {
    if (gameState?.points && totalCartPoints > 0) {
      const maxPossible = Math.min(gameState.points, totalCartPoints);
      // default to 50% points or max available
      const defaultSplit = Math.min(maxPossible, Math.round(totalCartPoints / 2));
      setSplitPointsApplied(defaultSplit);
    }
  }, [totalCartPoints, gameState?.points]);

  // Execute Order Placement (Points, Card, or Hybrid Split)
  const handleCompleteCheckout = async (paymentMethod: 'points' | 'card' | 'split_points_usd') => {
    if (cart.length === 0) return;
    setIsCheckingOut(true);

    try {
      localStorage.setItem('jincx_shipping_address', JSON.stringify(shippingAddress));
    } catch (e) {
      console.warn(e);
    }

    const pointsUsed = paymentMethod === 'split_points_usd' ? splitPointsApplied : paymentMethod === 'points' ? totalCartPoints : 0;
    const discountUsd = pointsUsed * 0.01;
    const remainingUsdToCharge = Number(Math.max(0, totalCartUsd - discountUsd).toFixed(2));

    const res = await placeStoreOrder({
      userUid: authContext?.user?.sub || 'guest_dev_user',
      userName: shippingAddress.fullName,
      userEmail: shippingAddress.email,
      cartItems: cart,
      paymentMethod,
      shippingAddress,
      splitPointsUsed: pointsUsed,
      splitUsdPaid: remainingUsdToCharge
    });

    setIsCheckingOut(false);

    if (res.success && res.order) {
      setLatestOrder(res.order);
      setCart([]);
      setCheckoutStep('success');
      refreshUserStats();

      // Sync shipping address and order count to user profile
      if (authContext?.user?.sub) {
        try {
          const profileRef = doc(db, 'user_profiles', authContext.user.sub);
          setDoc(profileRef, { 
            shippingAddress, 
            updatedAt: new Date().toISOString() 
          }, { merge: true });
        } catch (err) {
          console.warn('Profile shipping save error', err);
        }
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('jincx_store_orders_updated', { detail: res.order }));
        window.dispatchEvent(new CustomEvent('jincx_points_updated'));
      }

      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err) {
        console.warn(err);
      }
    } else {
      alert(res.error || 'Failed to place order. Please verify your balance.');
    }
  };

  // Daily Spin Trigger
  const handleSpinWheel = async () => {
    if (isSpinning) return;
    setIsSpinning(true);

    const spinTimer = setTimeout(async () => {
      const uid = authContext?.user?.sub || 'guest_dev_user';
      const result = await claimDailySpinReward(uid);
      setSpinResult(result.pointsAwarded);
      setIsSpinning(false);
      refreshUserStats();

      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 }
        });
      } catch (e) {
        console.warn(e);
      }
    }, 2000);

    return () => clearTimeout(spinTimer);
  };

  // Filter and sort products (strictly Printful & Printify API items)
  const filteredProducts = products.filter(p => {
    const isApiItem = p.provider === 'printful' || p.provider === 'printify';
    if (!isApiItem) return false;

    const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
    const matchesProvider = providerFilter === 'all' || p.provider === providerFilter;
    const matchesQuery = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesProvider && matchesQuery;
  }).sort((a, b) => {
    if (sortBy === 'points-asc') return a.pointsPrice - b.pointsPrice;
    if (sortBy === 'points-desc') return b.pointsPrice - a.pointsPrice;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0;
  });

  const levelInfo = calculateLevel(gameState?.xp || 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white pb-24 font-sans">
      
      {/* 1. Header Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Brand and API Status */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black tracking-tight text-slate-900 uppercase">
                  JINCX STORE
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  <CheckCircle2 className="w-3 h-3 text-indigo-600" />
                  <span>PRINTFUL & PRINTIFY API</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                On-demand custom apparel & developer gear fulfilled via direct API
              </p>
            </div>
          </div>

          {/* User Balance & Actions */}
          <div className="flex items-center gap-2.5">
            
            {/* Point Cards & Crypto Hub Button */}
            <button
              onClick={() => {
                setCryptoModalTab('buy');
                setIsCryptoModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-emerald-500/10 hover:from-amber-500/20 hover:to-emerald-500/20 border border-amber-500/30 text-amber-900 font-mono text-xs font-bold transition-all shadow-2xs hover:scale-105"
              title="Buy Point Cards with USD or explore $JNCX Crypto Terminal"
            >
              <Coins className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
              <span className="hidden sm:inline">Point Cards</span>
              <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded-md font-black">
                $JNCX
              </span>
            </button>

            {/* Daily Spin / Points Claim */}
            <button
              onClick={() => {
                setSpinResult(null);
                setIsSpinModalOpen(true);
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              title="Daily Matrix Spin"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Daily Spin</span>
            </button>

            {/* Points Balance Pill */}
            <button
              onClick={() => {
                setCryptoModalTab('vault');
                setIsCryptoModalOpen(true);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 shadow-xs transition-colors cursor-pointer"
              title="Click to view Crypto Point Cards & Vault"
            >
              <span className="text-sm">🪙</span>
              <div className="flex flex-col text-left leading-none">
                <span className="text-[9px] font-mono uppercase font-bold text-amber-700">Available</span>
                <span className="text-xs font-black font-mono">
                  {(gameState?.points ?? 1250).toLocaleString()} PTS
                </span>
              </div>
            </button>

            {/* User Profile & Rewards Button */}
            {authContext?.user && (
              <button
                onClick={() => {
                  if (navContext?.setActivePage) navContext.setActivePage('profile');
                }}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 border border-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                title="Open Profile, Live Orders & Point Cards Vault"
              >
                <img src={authContext.user.picture} alt="" className="w-4 h-4 rounded-full border border-indigo-500" />
                <span className="hidden md:inline font-mono text-[11px]">Profile &amp; Orders</span>
              </button>
            )}

            {/* Shopping Bag Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="bg-indigo-800 px-1.5 py-0.5 rounded-md text-[11px] font-mono font-bold">
                {cart.reduce((a, b) => a + b.quantity, 0)}
              </span>
            </button>
          </div>

        </div>
      </header>

      {/* 2. Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* JINCX IO+ & Crypto Market Quick Hub Banner */}
        <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 text-xl font-bold">
              📈
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-sm text-white tracking-tight">JINCX IO Crypto Market &amp; IO+ Perks</h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  SAVE 15% - 25% WITH IO+
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Trade sovereign $JNCX tokens, run AI market prediction tools, and cash out profits directly into Store Points or your bank account.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              onClick={() => {
                if (navContext?.setActivePage) navContext.setActivePage('crypto');
              }}
              className="flex-1 md:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Open Crypto Exchange</span>
            </button>
            <button
              onClick={() => {
                setCryptoModalTab('vault');
                setIsCryptoModalOpen(true);
              }}
              className="flex-1 md:flex-none px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap"
            >
              Points Vault
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-6 gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'catalog'
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Official Merch Catalog ({filteredProducts.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'orders'
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Orders & Tracking ({ordersHistory.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('integrations')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'integrations'
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>API Integrations</span>
            </button>
          </div>

          {/* Currency Switcher */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-mono uppercase text-slate-400 font-bold px-2">Currency:</span>
            <button
              onClick={() => setCurrencyMode('points')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                currencyMode === 'points'
                  ? 'bg-amber-400 text-slate-950 font-black shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Points</span>
            </button>
            <button
              onClick={() => setCurrencyMode('usd')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                currencyMode === 'usd'
                  ? 'bg-emerald-600 text-white font-black shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>USD ($)</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Catalog View */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            
            {/* Point Cards & Crypto Hub Hero Banner */}
            <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 sm:p-6 text-white border border-indigo-800/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                    NEW FEATURE • $JNCX CRYPTO POINT CARDS
                  </span>
                  <span className="text-xs text-slate-400 font-mono hidden sm:inline">100 PTS = $1.00 USD</span>
                </div>
                <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
                  Buy Point Cards with USD &amp; Use Split Hybrid Checkout
                </h2>
                <p className="text-xs text-slate-300">
                  Buy $1, $5, $10, $25, $50, or $100 point cards with real USD, roll random lucky minting multipliers (up to +60% bonus points), and combine your points with USD at checkout!
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                <button
                  onClick={() => {
                    setCryptoModalTab('buy');
                    setIsCryptoModalOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 text-xs font-black shadow-md transition-all flex items-center gap-1.5"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>Buy Point Cards</span>
                </button>

                <button
                  onClick={() => {
                    setCryptoModalTab('redeem');
                    setIsCryptoModalOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20 flex items-center gap-1.5"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Redeem PIN</span>
                </button>

                <button
                  onClick={() => {
                    setCryptoModalTab('terminal');
                    setIsCryptoModalOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-mono font-bold transition-all border border-slate-700 flex items-center gap-1"
                  title="Open live crypto market metrics & currency converter"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Terminal</span>
                </button>
              </div>
            </div>

            {/* Filter & Toolbar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              
              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
                {[
                  { id: 'all', label: 'All Gear' },
                  { id: 'apparel', label: '👕 Apparel' },
                  { id: 'desk', label: '🖥️ Desk & Setup' },
                  { id: 'accessories', label: '🏷️ Accessories' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id as any)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      activeCategory === cat.id
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Search, Sort & Printful Sync Button */}
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <div className="relative flex-1 sm:w-48">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search catalog..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  <option value="featured">Featured</option>
                  <option value="points-asc">Price: Low to High</option>
                  <option value="points-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>

                <button
                  onClick={handleSyncPrintfulCatalog}
                  disabled={isSyncingCatalog}
                  title="Sync with live Printful store"
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap border border-slate-200"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${isSyncingCatalog ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Sync API</span>
                </button>
              </div>

            </div>

            {/* Clean Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 space-y-3">
                <ShoppingBag className="w-10 h-10 mx-auto text-slate-400" />
                <h3 className="text-sm font-bold text-slate-800">No products found</h3>
                <p className="text-xs text-slate-500">
                  Try adjusting your search filters or sync products from your Printful API.
                </p>
                <button
                  onClick={() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-xs hover:bg-indigo-700"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredProducts.map((product) => {
                  const userCanAfford = (gameState?.points ?? 1250) >= product.pointsPrice;

                  return (
                    <div
                      key={product.id}
                      className="group bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-400 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden relative"
                    >
                      {/* Product Image Frame */}
                      <div 
                        className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer"
                        onClick={() => handleOpenProduct(product)}
                      >
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />

                        {/* Provider Pill (Printful or Printify) */}
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wide shadow-xs ${
                            product.provider === 'printful'
                              ? 'bg-orange-500 text-white'
                              : 'bg-emerald-600 text-white'
                          }`}>
                            {product.provider === 'printful' ? 'Printful DTG' : 'Printify DTG'}
                          </span>
                          {product.badge && (
                            <span className="px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase bg-slate-900 text-white shadow-xs">
                              {product.badge}
                            </span>
                          )}
                        </div>

                        {/* Rating Badge */}
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-white/90 backdrop-blur-md px-2 py-0.5 rounded-md border border-slate-200/80 text-[10px] font-bold font-mono text-slate-700 shadow-xs">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span>{product.rating}</span>
                        </div>

                        {/* Color Swatch Preview */}
                        <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 bg-white/90 backdrop-blur-md p-1 rounded-md border border-slate-200/80 shadow-xs">
                          {product.colors.map(c => (
                            <span
                              key={c.name}
                              title={c.name}
                              className={`w-2.5 h-2.5 rounded-full border border-slate-300 ${c.previewClass}`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Product Details */}
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="text-[10px] font-mono text-slate-400 uppercase mb-1">
                            SKU: {product.sku}
                          </div>
                          
                          <h3 
                            onClick={() => handleOpenProduct(product)}
                            className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1 cursor-pointer"
                          >
                            {product.name}
                          </h3>

                          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                            {product.subtitle || product.description}
                          </p>
                        </div>

                        {/* Price & Action Row */}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <div>
                            {currencyMode === 'points' ? (
                              <div>
                                <div className="text-sm font-black font-mono text-amber-700 leading-none">
                                  {product.pointsPrice.toLocaleString()} <span className="text-[10px] text-amber-600">PTS</span>
                                </div>
                                <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                                  ${product.usdPrice.toFixed(2)} USD
                                </div>
                              </div>
                            ) : (
                              <div>
                                <div className="text-sm font-black font-mono text-emerald-700 leading-none">
                                  ${product.usdPrice.toFixed(2)} <span className="text-[10px] text-slate-400">USD</span>
                                </div>
                                <div className="text-[10px] font-mono text-amber-600 mt-0.5">
                                  {product.pointsPrice.toLocaleString()} Pts
                                </div>
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => handleOpenProduct(product)}
                            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1"
                          >
                            <span>Options</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>

                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* Tab 2: Orders & Dispatch History */}
        {activeTab === 'orders' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 flex-wrap gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Package className="w-5 h-5 text-indigo-600" />
                  <span>Merchandise Orders & API Fulfillment Tracking</span>
                </h2>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Track orders dispatched to Printful and Printify automated fulfillment printers
                </p>
              </div>
              <button
                onClick={refreshUserStats}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-mono text-slate-700 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Orders</span>
              </button>
            </div>

            {ordersHistory.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-3">
                <Package className="w-10 h-10 mx-auto text-slate-300" />
                <p className="text-xs font-mono">No placed orders found yet.</p>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-xs"
                >
                  Browse Catalog
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {ordersHistory.map(order => (
                  <div
                    key={order.orderId}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-200/60 pb-2.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-indigo-700">
                            ORDER #{order.orderId}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-mono uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                            {order.paymentMethod === 'points' ? `${order.totalPoints.toLocaleString()} PTS` : `$${order.totalUsd} USD`}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Placed: {new Date(order.createdAt).toLocaleString()} • Carrier: {order.carrier || 'Standard DTG'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
                          Status: Production Queued
                        </span>
                        <button
                          onClick={() => {
                            const json = JSON.stringify(order.printfulPayload || order.printifyPayload, null, 2);
                            navigator.clipboard.writeText(json);
                            setCopiedPayloadId(order.orderId);
                            setTimeout(() => setCopiedPayloadId(null), 2000);
                          }}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-slate-100 text-[10px] font-mono text-slate-700 border border-slate-200"
                        >
                          <Copy className="w-3 h-3 text-indigo-600" />
                          <span>{copiedPayloadId === order.orderId ? 'Copied' : 'Copy API Payload'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Order items */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-2 rounded-xl bg-white border border-slate-200 shadow-2xs">
                          <img src={item.image} alt={item.productName} className="w-12 h-12 object-cover rounded-lg" referrerPolicy="no-referrer" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">{item.productName}</p>
                            <p className="text-[10px] font-mono text-slate-500">
                              {item.color} {item.size ? `• Size ${item.size}` : ''} • Qty: {item.quantity}
                            </p>
                            <span className="text-[9px] font-mono text-amber-600 font-bold">
                              {item.pointsPrice.toLocaleString()} Pts
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-[11px] font-mono text-slate-600 bg-white p-2.5 rounded-lg flex items-center justify-between flex-wrap gap-2 border border-slate-200">
                      <span>Ship To: {order.shippingAddress.fullName}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}</span>
                      <span className="text-indigo-600 font-bold">Tracking: {order.trackingNumber}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: API & Print Provider Integrations Hub */}
        {activeTab === 'integrations' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 flex-wrap gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-indigo-600" />
                  <span>Printful & Printify API Developer Gateway</span>
                </h2>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Direct REST integration connecting your store to automated print-on-demand fulfillment
                </p>
              </div>

              <button
                onClick={async () => {
                  setIsTestingConnection(true);
                  const status = await checkPrintfulConnection();
                  setIsTestingConnection(false);
                  setConnectionStatus({
                    printful: status.connected,
                    configured: status.configured,
                    message: status.message
                  });
                  if (status.connected) {
                    const liveRes = await fetchLivePrintfulProducts();
                    if (liveRes.success && liveRes.products.length > 0) {
                      setProducts(prev => {
                        const map = new Map<string, StoreProduct>();
                        [...liveRes.products, ...prev].forEach(p => map.set(p.id, p));
                        return Array.from(map.values()).filter(p => p.provider === 'printful' || p.provider === 'printify');
                      });
                    }
                  }
                }}
                disabled={isTestingConnection}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isTestingConnection ? 'animate-spin' : ''}`} />
                <span>Test API Handshake</span>
              </button>
            </div>

            {/* Connection Status Banner */}
            {connectionStatus && (
              <div className={`p-4 rounded-xl border text-xs font-mono space-y-1 ${
                connectionStatus.printful
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}>
                <div className="flex items-center gap-2 font-bold">
                  {connectionStatus.printful ? <Check className="w-4 h-4 text-emerald-600" /> : <ShieldCheck className="w-4 h-4 text-amber-600" />}
                  <span>{connectionStatus.printful ? 'Printful API Handshake Active' : 'Printful Environment Configuration'}</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  {connectionStatus.message || 'Server proxy endpoints (/api/printful/*) are active. Synced items automatically appear in your catalog.'}
                </p>
              </div>
            )}

            {/* API Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Printful Gateway */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono text-orange-800 uppercase flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                    <span>Printful Developer API V2</span>
                  </span>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-orange-100 text-orange-800">
                    https://api.printful.com
                  </span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs font-mono space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Credential Secret:</span>
                    <span className="text-slate-800 font-bold">PRINTFUL_API_KEY</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Store ID (Optional):</span>
                    <span className="text-slate-800 font-bold">PRINTFUL_STORE_ID</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Security Mode:</span>
                    <span className="text-emerald-700 font-bold">Server-Side Proxy Only</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Keys are read securely by Express server-side routes and never exposed to the client.
                </p>
              </div>

              {/* Printify Gateway */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono text-emerald-800 uppercase flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Printify API V1 Integration</span>
                  </span>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                    v1/shops/orders.json
                  </span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs font-mono space-y-2">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">Printify Shop ID</label>
                    <input
                      type="text"
                      placeholder="e.g. 14298102"
                      value={integrationSettings.printifyShopId}
                      onChange={(e) => {
                        const updated = { ...integrationSettings, printifyShopId: e.target.value };
                        setIntegrationSettings(updated);
                        saveStoreSettings(updated);
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Orders for Printify items synthesize direct blueprints (Hoodies, XXL Desk Mats, Tech Jackets).
                </p>
              </div>

            </div>

            {/* Payload Schema Viewer */}
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold text-slate-700 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-indigo-600" />
                <span>Automated Fulfillment Order Payload Schema (POST /orders)</span>
              </span>
              <pre className="p-4 rounded-xl bg-slate-900 text-[11px] font-mono text-indigo-300 overflow-x-auto custom-scrollbar">
{`// Printful API V2 POST /orders?confirm=true
{
  "external_id": "JNCX-ORD-9021",
  "recipient": {
    "name": "Anthony Pate II",
    "email": "anthonypatejr@gmail.com",
    "address1": "742 Evergreen Cyber Way",
    "city": "San Francisco",
    "state_code": "CA",
    "country_code": "US",
    "zip": "94107"
  },
  "items": [
    {
      "sync_variant_id": 4012,
      "quantity": 1,
      "retail_price": "28.00",
      "name": "JINCX Zero-Trust Minimalist Tee"
    }
  ]
}`}
              </pre>
            </div>

          </div>
        )}

      </main>

      {/* 3. Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl custom-scrollbar relative border border-slate-200">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
              
              {/* Image & Gallery */}
              <div className="space-y-3">
                <div className="aspect-square rounded-2xl bg-slate-100 overflow-hidden border border-slate-200">
                  <img
                    src={selectedProduct.images[selectedImageIndex] || selectedProduct.images[0]}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {selectedProduct.images.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {selectedProduct.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                          selectedImageIndex === idx ? 'border-indigo-600 scale-95' : 'border-slate-200 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="thumb" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Fulfillment Info */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] font-mono space-y-1">
                  <div className="flex justify-between text-slate-500">
                    <span>Provider:</span>
                    <span className="text-indigo-700 font-bold uppercase">{selectedProduct.provider}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Technique:</span>
                    <span className="text-slate-800">{selectedProduct.printTechnique}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Production SLA:</span>
                    <span className="text-emerald-700 font-bold">{selectedProduct.fulfillmentDays}</span>
                  </div>
                </div>
              </div>

              {/* Product Info & Selectors */}
              <div className="flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      SKU: {selectedProduct.sku}
                    </span>
                    <div className="flex items-center gap-1 text-amber-600 text-xs font-bold font-mono">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{selectedProduct.rating} ({selectedProduct.reviewsCount} reviews)</span>
                    </div>
                  </div>

                  <h2 className="text-xl font-bold text-slate-900">
                    {selectedProduct.name}
                  </h2>
                  <p className="text-xs text-indigo-600 font-medium mt-0.5">
                    {selectedProduct.subtitle}
                  </p>

                  <p className="text-xs text-slate-600 leading-relaxed mt-3">
                    {selectedProduct.description}
                  </p>

                  {/* Color Selector */}
                  <div className="mt-4 space-y-1.5">
                    <label className="text-[11px] font-mono uppercase text-slate-600 font-bold flex justify-between">
                      <span>Color Variant:</span>
                      <span className="text-indigo-600">{selectedColor}</span>
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {selectedProduct.colors.map(c => (
                        <button
                          key={c.name}
                          onClick={() => setSelectedColor(c.name)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                            selectedColor === c.name 
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-xs' 
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <span className={`w-3 h-3 rounded-full border border-slate-300 ${c.previewClass}`} />
                          <span>{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size Selector */}
                  {selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
                    <div className="mt-4 space-y-1.5">
                      <label className="text-[11px] font-mono uppercase text-slate-600 font-bold flex justify-between">
                        <span>Size:</span>
                        <span className="text-indigo-600">{selectedSize}</span>
                      </label>
                      <div className="flex items-center gap-2 flex-wrap">
                        {selectedProduct.sizes.map(sz => (
                          <button
                            key={sz}
                            onClick={() => setSelectedSize(sz)}
                            className={`w-9 h-9 rounded-xl font-mono text-xs font-bold border transition-all flex items-center justify-center ${
                              selectedSize === sz
                                ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Specs Bullets */}
                  <div className="mt-4 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] font-mono uppercase font-bold text-slate-600">Material & Build:</span>
                    <ul className="text-[11px] text-slate-600 space-y-1 pl-4 list-disc marker:text-indigo-600">
                      {selectedProduct.specs.map((sp, i) => (
                        <li key={i}>{sp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Price & Add to Bag Buttons */}
                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xl font-black font-mono text-amber-700 flex items-center gap-1">
                      {selectedProduct.pointsPrice.toLocaleString()} <span className="text-xs text-amber-600 font-bold">PTS</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      or ${selectedProduct.usdPrice.toFixed(2)} USD
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        handleAddToCart(selectedProduct, selectedColor, selectedSize);
                        setSelectedProduct(null);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all border border-slate-200"
                    >
                      Add to Bag
                    </button>
                    <button
                      onClick={() => {
                        handleAddToCart(selectedProduct, selectedColor, selectedSize);
                        setSelectedProduct(null);
                        setIsCheckingOut(false);
                        setIsCartOpen(true);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                    >
                      <Zap className="w-4 h-4 fill-white" />
                      <span>Instant Redeem</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

      {/* 4. Cart & Checkout Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white border-l border-slate-200 h-full flex flex-col justify-between shadow-2xl p-6 overflow-y-auto custom-scrollbar">
            
            {/* Header */}
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-base font-bold text-slate-900">Your Reward Bag</h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700">
                    {cart.reduce((a, b) => a + b.quantity, 0)} Items
                  </span>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Items List */}
              {cart.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-3">
                  <ShoppingBag className="w-12 h-12 mx-auto text-slate-300" />
                  <p className="text-xs font-mono">Your reward bag is empty.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[40vh] overflow-y-auto custom-scrollbar pr-1">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <img src={item.product.images[0]} alt={item.product.name} className="w-12 h-12 object-cover rounded-lg border border-slate-200" referrerPolicy="no-referrer" />
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{item.product.name}</h4>
                        <p className="text-[10px] font-mono text-slate-500">
                          {item.selectedColor} {item.selectedSize ? `• Size ${item.selectedSize}` : ''}
                        </p>
                        <span className="text-[11px] font-mono font-bold text-amber-700">
                          {(item.product.pointsPrice * item.quantity).toLocaleString()} Pts
                        </span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
                        <button
                          onClick={() => handleUpdateQuantity(idx, -1)}
                          className="p-1 text-slate-500 hover:text-slate-900"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-mono font-bold text-slate-900 px-1">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(idx, 1)}
                          className="p-1 text-slate-500 hover:text-slate-900"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemoveFromCart(idx)}
                        className="p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Shipping Form */}
              {cart.length > 0 && (
                <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-700 font-mono font-bold">
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-indigo-600" />
                      <span>Shipping Destination:</span>
                    </span>
                  </div>

                  <div className="space-y-1.5 font-mono text-[11px]">
                    <input
                      type="text"
                      placeholder="Recipient Full Name"
                      value={shippingAddress.fullName}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Street Address"
                      value={shippingAddress.address1}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, address1: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="City"
                        value={shippingAddress.city}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                        className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="State / Zip"
                        value={`${shippingAddress.state} ${shippingAddress.zip}`}
                        onChange={(e) => {
                          const parts = e.target.value.split(' ');
                          setShippingAddress({ 
                            ...shippingAddress, 
                            state: parts[0] || 'CA', 
                            zip: parts[1] || '94107' 
                          });
                        }}
                        className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Cart Summary & Actions with Split Payment Support */}
            {cart.length > 0 && (
              <div className="pt-4 border-t border-slate-200 space-y-3.5">
                
                {/* Subtotal summary */}
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between text-slate-500">
                    <span>Order Subtotal:</span>
                    <span className="text-amber-700 font-bold">{totalCartPoints.toLocaleString()} PTS (${totalCartUsd.toFixed(2)} USD)</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>DTG Fulfillment:</span>
                    <span className="text-emerald-700 font-bold">Standard Automated API</span>
                  </div>
                </div>

                {/* Hybrid Split Points + USD Configuration Box */}
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono font-bold text-amber-950 flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5 text-amber-600" />
                      <span>Use Points with USD (Split)</span>
                    </label>
                    <span className="text-[10px] font-mono text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md font-bold">
                      100 PTS = $1.00 USD
                    </span>
                  </div>

                  {/* Points Slider & Quick Presets */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-600 text-[11px]">Apply Points:</span>
                      <span className="font-black text-amber-700">
                        {splitPointsApplied.toLocaleString()} PTS (-${(splitPointsApplied * 0.01).toFixed(2)} USD)
                      </span>
                    </div>

                    <input
                      type="range"
                      min="0"
                      max={Math.min(gameState?.points || 0, totalCartPoints)}
                      step="50"
                      value={splitPointsApplied}
                      onChange={(e) => setSplitPointsApplied(parseInt(e.target.value, 10))}
                      className="w-full h-1.5 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                    />

                    {/* Quick percentage buttons */}
                    <div className="flex items-center justify-between gap-1 pt-1">
                      {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                        const maxPts = Math.min(gameState?.points || 0, totalCartPoints);
                        const ptsVal = Math.round(maxPts * ratio);
                        const label = ratio === 0 ? '0%' : ratio === 1 ? 'Max' : `${ratio * 100}%`;
                        return (
                          <button
                            key={ratio}
                            type="button"
                            onClick={() => setSplitPointsApplied(ptsVal)}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all ${
                              splitPointsApplied === ptsVal
                                ? 'bg-amber-600 text-white'
                                : 'bg-white border border-amber-200 text-amber-900 hover:bg-amber-100'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Remaining Due */}
                    <div className="pt-2 border-t border-amber-200/60 flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-700 font-bold">Remaining Card/USD Due:</span>
                      <span className="text-sm font-black text-indigo-700">
                        ${Math.max(0, totalCartUsd - splitPointsApplied * 0.01).toFixed(2)} USD
                      </span>
                    </div>
                  </div>

                  {/* Buy Point Cards Link */}
                  <div className="pt-1 flex items-center justify-between text-[11px] font-mono text-amber-900">
                    <span className="text-slate-500">Available: {(gameState?.points || 0).toLocaleString()} PTS</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCryptoModalTab('buy');
                        setIsCryptoModalOpen(true);
                      }}
                      className="text-indigo-600 font-bold hover:underline flex items-center gap-0.5"
                    >
                      <span>+ Buy Point Cards</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  {/* Split Checkout Button (if points applied > 0 and remaining USD > 0) */}
                  {splitPointsApplied > 0 && splitPointsApplied < totalCartPoints && (
                    <button
                      onClick={() => handleCompleteCheckout('split_points_usd')}
                      disabled={isCheckingOut}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white text-xs font-black shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-amber-200" />
                      <span>
                        {isCheckingOut 
                          ? 'Authorizing Split Payment...' 
                          : `Pay Split: $${Math.max(0, totalCartUsd - splitPointsApplied * 0.01).toFixed(2)} USD + ${splitPointsApplied.toLocaleString()} PTS`}
                      </span>
                    </button>
                  )}

                  {/* 100% Points Button */}
                  {(gameState?.points || 0) >= totalCartPoints ? (
                    <button
                      onClick={() => handleCompleteCheckout('points')}
                      disabled={isCheckingOut}
                      className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black shadow-xs transition-all flex items-center justify-center gap-2"
                    >
                      <Zap className="w-4 h-4 fill-slate-950" />
                      <span>
                        {isCheckingOut ? 'Dispatching...' : `Pay 100% with Points (${totalCartPoints.toLocaleString()} PTS)`}
                      </span>
                    </button>
                  ) : null}

                  {/* 100% USD Card Button */}
                  <button
                    onClick={() => handleCompleteCheckout('card')}
                    disabled={isCheckingOut}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Pay 100% with Card (${totalCartUsd.toFixed(2)} USD)</span>
                  </button>
                </div>

              </div>
            )}

          </div>
        </div>
      )}

      {/* 5. Daily Spin Modal */}
      {isSpinModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl relative border border-slate-200">
            <button
              onClick={() => setIsSpinModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-2xl text-indigo-600">
              🎰
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">Daily Matrix Spin</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Spin once every 24 hours for free bonus JINCX Points!
              </p>
            </div>

            <div className="py-4 flex items-center justify-center">
              <div className={`w-32 h-32 rounded-full border-4 border-dashed border-indigo-400 flex items-center justify-center bg-slate-50 ${
                isSpinning ? 'animate-spin' : ''
              }`}>
                <div className="text-center">
                  <span className="text-2xl font-black font-mono text-amber-700">
                    {isSpinning ? '???' : spinResult ? `+${spinResult}` : '500'}
                  </span>
                  <span className="block text-[8px] font-mono text-indigo-600 font-bold uppercase tracking-wider">
                    {spinResult ? 'POINTS WON' : 'MAX BONUS'}
                  </span>
                </div>
              </div>
            </div>

            {spinResult ? (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono">
                <p className="font-bold">🎉 +{spinResult} Points added to your balance!</p>
              </div>
            ) : (
              <button
                onClick={handleSpinWheel}
                disabled={isSpinning}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSpinning ? 'Spinning...' : 'SPIN FOR POINTS'}</span>
              </button>
            )}

          </div>
        </div>
      )}

      {/* 6. JINCX Point Cards & Crypto Hub Modal */}
      <PointCardsCryptoModal
        isOpen={isCryptoModalOpen}
        onClose={() => {
          setIsCryptoModalOpen(false);
          refreshUserStats();
        }}
        userUid={authContext?.user?.sub || 'guest_dev_user'}
        userName={authContext?.user?.name || 'Anthony Pate'}
        userEmail={authContext?.user?.email || 'dev@jincx.io'}
        initialTab={cryptoModalTab}
      />

    </div>
  );
};

export default StorePage;
