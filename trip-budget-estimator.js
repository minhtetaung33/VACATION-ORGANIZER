import {
  ICONS,
  appStore,
  plannerHooks,
  uid,
  esc,
  resolveCategoryKey,
  getAllCategories,
  getCategoryMeta,
  getStopMapUrl,
  getStopLocationLabel,
  showToast,
  openModal,
  closeModal,
  openConfirmDeleteModal,
  scheduleCloudSave
} from './trip-planner.js';

/**
 * ============================================================================
 * GLOBAL + CUSTOM CURRENCY REGISTRY & MULTI-COUNTRY LIVE FX ENGINE
 * ============================================================================
 */
export const CURRENCY_META = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', decimals: 2 },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', decimals: 0 },
  CAD: { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', decimals: 2 },
  MXN: { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso', decimals: 2 },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', decimals: 2 },
  NZD: { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', decimals: 2 },
  CHF: { code: 'CHF', symbol: 'CHF ', name: 'Swiss Franc', decimals: 2 },
  KRW: { code: 'KRW', symbol: '₩', name: 'South Korean Won', decimals: 0 },
  THB: { code: 'THB', symbol: '฿', name: 'Thai Baht', decimals: 2 },
  SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', decimals: 2 },
  HKD: { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar', decimals: 2 },
  TWD: { code: 'TWD', symbol: 'NT$', name: 'Taiwan Dollar', decimals: 0 },
  CNY: { code: 'CNY', symbol: 'CN¥', name: 'Chinese Yuan', decimals: 2 },
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', decimals: 2 },
  PHP: { code: 'PHP', symbol: '₱', name: 'Philippine Peso', decimals: 2 },
  VND: { code: 'VND', symbol: '₫', name: 'Vietnamese Dong', decimals: 0 },
  BRL: { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', decimals: 2 },
  AED: { code: 'AED', symbol: 'AED ', name: 'UAE Dirham', decimals: 2 }
};

// Baseline USD rates used only until live FX response returns or while offline
const FALLBACK_USD_RATES = {
  USD: 1, EUR: 0.92, GBP: 0.79, JPY: 152, CAD: 1.38, MXN: 19.5, AUD: 1.53,
  NZD: 1.66, CHF: 0.88, KRW: 1380, THB: 34.5, SGD: 1.34, HKD: 7.78,
  TWD: 32.1, CNY: 7.22, INR: 84.2, PHP: 58.0, VND: 25300, BRL: 5.7, AED: 3.67
};

const DESTINATION_CURRENCY_HINTS = [
  { regex: /\b(japan|tokyo|kyoto|osaka|sapporo|hiroshima|okinawa|fukuoka)\b/i, code: 'JPY', label: 'Japan' },
  { regex: /\b(france|paris|italy|rome|milan|venice|spain|madrid|barcelona|germany|berlin|munich|netherlands|amsterdam|portugal|lisbon|greece|athens|austria|vienna|ireland|dublin)\b/i, code: 'EUR', label: 'Europe' },
  { regex: /\b(united kingdom|england|london|scotland|edinburgh|manchester|wales)\b/i, code: 'GBP', label: 'United Kingdom' },
  { regex: /\b(canada|vancouver|toronto|montreal|banff|calgary|quebec|whistler)\b/i, code: 'CAD', label: 'Canada' },
  { regex: /\b(mexico|cancun|cabo|tulum|mexico city|puerto vallarta|oaxaca|tijuana|ensenada)\b/i, code: 'MXN', label: 'Mexico' },
  { regex: /\b(australia|sydney|melbourne|brisbane|perth|gold coast)\b/i, code: 'AUD', label: 'Australia' },
  { regex: /\b(new zealand|auckland|queenstown|wellington)\b/i, code: 'NZD', label: 'New Zealand' },
  { regex: /\b(switzerland|zurich|geneva|interlaken|lucerne|zermatt)\b/i, code: 'CHF', label: 'Switzerland' },
  { regex: /\b(south korea|korea|seoul|busan|jeju)\b/i, code: 'KRW', label: 'South Korea' },
  { regex: /\b(thailand|bangkok|phuket|chiang mai|krabi)\b/i, code: 'THB', label: 'Thailand' },
  { regex: /\b(singapore)\b/i, code: 'SGD', label: 'Singapore' },
  { regex: /\b(hong kong)\b/i, code: 'HKD', label: 'Hong Kong' },
  { regex: /\b(taiwan|taipei)\b/i, code: 'TWD', label: 'Taiwan' },
  { regex: /\b(china|beijing|shanghai|shenzhen)\b/i, code: 'CNY', label: 'China' },
  { regex: /\b(india|mumbai|delhi|goa|jaipur)\b/i, code: 'INR', label: 'India' },
  { regex: /\b(philippines|manila|cebu|boracay|palawan)\b/i, code: 'PHP', label: 'Philippines' },
  { regex: /\b(vietnam|hanoi|ho chi minh|da nang|phu quoc)\b/i, code: 'VND', label: 'Vietnam' },
  { regex: /\b(brazil|rio de janeiro|sao paulo)\b/i, code: 'BRL', label: 'Brazil' },
  { regex: /\b(dubai|abu dhabi|united arab emirates|uae)\b/i, code: 'AED', label: 'UAE' }
];

export const TRAVELER_COLORS = {
  sky: { label: 'Sky', chip: 'bg-sky-500/20 border-sky-400/45 text-sky-200', avatar: 'from-sky-400 to-blue-500', dot: 'bg-sky-400' },
  orange: { label: 'Sunset', chip: 'bg-orange-500/20 border-orange-400/45 text-orange-200', avatar: 'from-orange-400 to-amber-500', dot: 'bg-orange-400' },
  emerald: { label: 'Mint', chip: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200', avatar: 'from-emerald-400 to-teal-500', dot: 'bg-emerald-400' },
  rose: { label: 'Rose', chip: 'bg-rose-500/20 border-rose-400/45 text-rose-200', avatar: 'from-rose-400 to-pink-500', dot: 'bg-rose-400' },
  violet: { label: 'Violet', chip: 'bg-violet-500/20 border-violet-400/45 text-violet-200', avatar: 'from-violet-400 to-fuchsia-500', dot: 'bg-violet-400' },
  amber: { label: 'Gold', chip: 'bg-amber-500/20 border-amber-400/45 text-amber-200', avatar: 'from-amber-400 to-yellow-500', dot: 'bg-amber-400' }
};

export const TRAVELER_GROUPS = {
  adult: { label: 'Adult', sub: '18+ yrs', badge: 'bg-sky-500/18 border-sky-400/35 text-sky-200' },
  kid: { label: 'Kid', sub: '3–17 yrs', badge: 'bg-amber-500/18 border-amber-400/35 text-amber-200' },
  infant: { label: 'Infant', sub: 'Under 3', badge: 'bg-rose-500/18 border-rose-400/35 text-rose-200' }
};

const VALID_CUSTOM_DECIMALS = [0, 2, 3, 4];

const FX_CACHE_KEY = 'tripos_fx_cache_v1';
const FX_CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

const fxStore = {
  cacheByBase: new Map(),
  pending: new Map(),
  dismissedSuggestTripId: new Set()
};

function loadFxCache() {
  try {
    const raw = window.localStorage?.getItem(FX_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    const now = Date.now();
    Object.entries(parsed).forEach(([base, entry]) => {
      if (entry && entry.rates && now - (entry.fetchedAt || 0) < 7 * 24 * 60 * 60 * 1000) {
        fxStore.cacheByBase.set(base, entry);
      }
    });
  } catch (err) {
    // Ignore storage read errors
  }
}

function saveFxCache() {
  try {
    const entries = Array.from(fxStore.cacheByBase.entries()).slice(-10);
    window.localStorage?.setItem(FX_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch (err) {
    // Ignore storage quota errors
  }
}

loadFxCache();

function sanitizeCustomCurrency(raw) {
  const code = String(raw?.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (code.length < 2) return null;
  const rawSymbol = String(raw?.symbol || code).trim().slice(0, 6);
  const symbol = rawSymbol.length > 2 && !rawSymbol.endsWith(' ') ? `${rawSymbol} ` : (rawSymbol || `${code} `);
  const name = String(raw?.name || `${code} Currency`).trim().slice(0, 40) || code;
  const rawDec = Number(raw?.decimals);
  const decimals = VALID_CUSTOM_DECIMALS.includes(rawDec) ? rawDec : 2;
  const rateRaw = raw?.ratePerHome;
  const ratePerHome = rateRaw !== null && rateRaw !== '' && rateRaw !== undefined && Number(rateRaw) > 0
    ? Number(rateRaw)
    : null;
  return { code, symbol, name, decimals, ratePerHome, isCustom: true };
}

export function getAllCurrencies(budget = appStore.state?.budget) {
  const merged = { ...CURRENCY_META };
  const customs = Array.isArray(budget?.customCurrencies) ? budget.customCurrencies : [];
  customs.forEach((raw) => {
    const c = sanitizeCustomCurrency(raw);
    if (c) merged[c.code] = c;
  });
  return merged;
}

export function getActiveTripCurrencies(budget = appStore.state?.budget) {
  if (!budget) return [];
  const home = String(budget.homeCurrency || 'USD').toUpperCase();
  const all = getAllCurrencies(budget);
  const seen = new Set();
  const list = [];

  const pushCode = (raw) => {
    const c = String(raw || '').toUpperCase().trim();
    if (!c || c === home || seen.has(c) || !all[c]) return;
    seen.add(c);
    list.push(c);
  };

  if (Array.isArray(budget.tripCurrencies)) {
    budget.tripCurrencies.forEach(pushCode);
  }
  if (budget.tripCurrency) {
    pushCode(budget.tripCurrency);
  }
  return list;
}

export function isValidCurrencyCode(code, budget = appStore.state?.budget) {
  const c = String(code || '').toUpperCase().trim();
  if (!c) return false;
  return Boolean(getAllCurrencies(budget)[c]);
}

export function getCurrencyMeta(code, budget = appStore.state?.budget) {
  const c = String(code || 'USD').toUpperCase();
  const all = getAllCurrencies(budget);
  return all[c] || CURRENCY_META.USD;
}

export function getCurrencySymbol(code, budget = appStore.state?.budget) {
  return getCurrencyMeta(code, budget).symbol;
}

export function formatMoney(amount, currencyCode = 'USD', { compact = false, budget = appStore.state?.budget } = {}) {
  const meta = getCurrencyMeta(currencyCode, budget);
  const num = Number(amount) || 0;
  const abs = Math.abs(num);
  const sign = num < 0 ? '−' : '';
  const maxFrac = compact && abs >= 100 ? 0 : meta.decimals;
  const minFrac = compact ? 0 : meta.decimals;
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac
  });
  return `${sign}${meta.symbol}${formatted}`;
}

export function getSupportedCurrencyOptionsHtml(
  selectedCode = 'USD',
  { includeNoneLabel = '', budget = appStore.state?.budget, groupTripFirst = true } = {}
) {
  const all = getAllCurrencies(budget);
  const homeCur = String(budget?.homeCurrency || 'USD').toUpperCase();
  const activeTripCurs = getActiveTripCurrencies(budget);

  const renderOpt = (c) =>
    `<option value="${esc(c.code)}" class="bg-slate-900" ${selectedCode === c.code ? 'selected' : ''}>${esc(c.code)} (${esc(c.symbol.trim())}) — ${esc(c.name)}${c.isCustom ? ' ★' : ''}</option>`;

  let html = '';
  if (includeNoneLabel) {
    html += `<option value="" class="bg-slate-900" ${!selectedCode ? 'selected' : ''}>${esc(includeNoneLabel)}</option>`;
  }

  if (groupTripFirst && activeTripCurs.length > 0) {
    const priorityCodes = [homeCur, ...activeTripCurs].filter((code, idx, arr) => all[code] && arr.indexOf(code) === idx);
    const prioritySet = new Set(priorityCodes);
    const rest = Object.values(all).filter((c) => !prioritySet.has(c.code));

    html += `<optgroup label="Active Trip Currencies" class="bg-slate-900 text-sky-300">`;
    html += priorityCodes.map((code) => renderOpt(all[code])).join('');
    html += `</optgroup>`;
    html += `<optgroup label="All Currencies" class="bg-slate-900 text-white/60">`;
    html += rest.map(renderOpt).join('');
    html += `</optgroup>`;
    return html;
  }

  html += Object.values(all).map(renderOpt).join('');
  return html;
}

/**
 * Helper: Rate of `code` per 1 `homeCur` (checks per-currency manual lock, custom rate, live cache, then fallback)
 */
function getRatePerHome(code, homeCur, budget) {
  if (code === homeCur) return { rate: 1, isManual: false, isLive: true, updatedDate: '' };

  const lockedMap = budget?.manualRates && typeof budget.manualRates === 'object' ? budget.manualRates : null;
  if (lockedMap && Number(lockedMap[code]) > 0) {
    return { rate: Number(lockedMap[code]), isManual: true, isLive: false, updatedDate: 'Locked' };
  }

  const primaryTrip = Array.isArray(budget?.tripCurrencies) && budget.tripCurrencies.length > 0
    ? budget.tripCurrencies[0]
    : String(budget?.tripCurrency || '').toUpperCase();
  if (Number(budget?.manualRate) > 0 && primaryTrip && code === primaryTrip) {
    return { rate: Number(budget.manualRate), isManual: true, isLive: false, updatedDate: 'Locked' };
  }

  const all = getAllCurrencies(budget);
  const meta = all[code];
  if (meta?.isCustom && Number(meta.ratePerHome) > 0) {
    return { rate: Number(meta.ratePerHome), isManual: true, isLive: false, updatedDate: 'Custom' };
  }

  const cachedHome = fxStore.cacheByBase.get(homeCur);
  if (cachedHome?.rates?.[code]) {
    return {
      rate: Number(cachedHome.rates[code]),
      isManual: false,
      isLive: true,
      updatedDate: cachedHome.updatedDate || ''
    };
  }

  const fHome = FALLBACK_USD_RATES[homeCur] || 1;
  const fCode = FALLBACK_USD_RATES[code] || 1;
  return { rate: fCode / fHome, isManual: false, isLive: false, updatedDate: 'Est.' };
}

/**
 * Compute exchange rate: 1 `fromCode` = ? `toCode`
 */
export function getEffectiveExchangeRate(fromCode, toCode, budget = appStore.state?.budget) {
  const from = String(fromCode || 'USD').toUpperCase();
  const to = String(toCode || 'USD').toUpperCase();
  if (from === to) return { rate: 1, isManual: false, isLive: true, updatedDate: '' };

  const home = String(budget?.homeCurrency || 'USD').toUpperCase();
  const rFrom = getRatePerHome(from, home, budget);
  const rTo = getRatePerHome(to, home, budget);

  if (rFrom.isManual || rTo.isManual) {
    if (rFrom.rate > 0 && rTo.rate > 0) {
      return {
        rate: rTo.rate / rFrom.rate,
        isManual: true,
        isLive: false,
        updatedDate: rTo.updatedDate || rFrom.updatedDate || 'Locked'
      };
    }
  }

  const cachedFrom = fxStore.cacheByBase.get(from);
  if (cachedFrom?.rates?.[to]) {
    return {
      rate: Number(cachedFrom.rates[to]),
      isManual: false,
      isLive: true,
      updatedDate: cachedFrom.updatedDate || ''
    };
  }

  if (rFrom.isLive && rTo.isLive && rFrom.rate > 0 && rTo.rate > 0) {
    return {
      rate: rTo.rate / rFrom.rate,
      isManual: false,
      isLive: true,
      updatedDate: rTo.updatedDate || rFrom.updatedDate || ''
    };
  }

  const fFrom = FALLBACK_USD_RATES[from] || 1;
  const fTo = FALLBACK_USD_RATES[to] || 1;
  return { rate: fTo / fFrom, isManual: false, isLive: false, updatedDate: 'Est.' };
}

export function convertToHomeCurrency(amount, itemCurrency, budget = appStore.state?.budget, { applyForeignFee = true } = {}) {
  const num = Number(amount) || 0;
  if (num === 0) return 0;
  const home = String(budget?.homeCurrency || 'USD').toUpperCase();
  const cur = String(itemCurrency || home).toUpperCase();
  if (cur === home) return num;

  const { rate } = getEffectiveExchangeRate(cur, home, budget);
  let converted = num * rate;
  const feePct = Number(budget?.foreignFeePct) || 0;
  if (applyForeignFee && feePct > 0) {
    converted *= 1 + feePct / 100;
  }
  return converted;
}

export function convertHomeToCurrency(homeAmount, targetCurrency, budget = appStore.state?.budget) {
  const target = String(targetCurrency || '').toUpperCase();
  const homeCur = String(budget?.homeCurrency || 'USD').toUpperCase();
  if (!target || target === homeCur) return null;
  const { rate } = getEffectiveExchangeRate(homeCur, target, budget);
  return (Number(homeAmount) || 0) * rate;
}

export function convertHomeToTripCurrency(homeAmount, budget = appStore.state?.budget) {
  const active = getActiveTripCurrencies(budget);
  if (active.length === 0) return null;
  return convertHomeToCurrency(homeAmount, active[0], budget);
}

async function fetchJsonSafe(url, timeoutMs = 5500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function refreshExchangeRates(force = false) {
  const budget = appStore.state?.budget;
  const base = String(budget?.homeCurrency || 'USD').toUpperCase();
  const existing = fxStore.cacheByBase.get(base);
  if (!force && existing && Date.now() - (existing.fetchedAt || 0) < FX_CACHE_TTL_MS) {
    return existing;
  }

  if (fxStore.pending.has(base)) return fxStore.pending.get(base);

  const job = (async () => {
    let rates = null;
    let updatedDate = '';
    let source = '';

    // 1. Primary: Frankfurter (free, open-source, zero API key)
    const frank = await fetchJsonSafe(`https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(base)}`);
    if (frank?.rates && typeof frank.rates === 'object') {
      rates = { [base]: 1, ...frank.rates };
      updatedDate = frank.date || '';
      source = 'Frankfurter';
    }

    // 2. Supplement or Fallback: Open ExchangeRate API (covers 160+ ISO currencies including MMK, MYR, IDR, etc.)
    const openEr = await fetchJsonSafe(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`);
    if (openEr?.result === 'success' && openEr?.rates) {
      rates = rates ? { ...openEr.rates, ...rates, [base]: 1 } : { [base]: 1, ...openEr.rates };
      if (!updatedDate && openEr.time_last_update_utc) {
        updatedDate = String(openEr.time_last_update_utc).slice(5, 16);
      }
      source = source ? `${source} + Live FX` : 'Open ER';
    }

    if (rates) {
      const entry = { rates, updatedDate, fetchedAt: Date.now(), source };
      fxStore.cacheByBase.set(base, entry);
      saveFxCache();
      renderBudget();
      return entry;
    }
    return existing || null;
  })();

  fxStore.pending.set(base, job);
  try {
    return await job;
  } finally {
    fxStore.pending.delete(base);
  }
}

/**
 * Multi-Country Auto-Suggest: detects ALL destination currencies not yet enabled on this trip
 */
function detectSuggestedTripCurrencies(trip = appStore.state) {
  const budget = trip?.budget;
  if (!budget) return [];
  const home = String(budget.homeCurrency || 'USD').toUpperCase();
  const activeSet = new Set(getActiveTripCurrencies(budget));
  const textBlob = (trip?.days || [])
    .map((d) => `${d?.location || ''} ${d?.locationFullName || ''}`)
    .join(' ');

  const found = [];
  const seenCodes = new Set();
  for (const hint of DESTINATION_CURRENCY_HINTS) {
    if (hint.regex.test(textBlob) && hint.code !== home && !activeSet.has(hint.code) && !seenCodes.has(hint.code)) {
      seenCodes.add(hint.code);
      found.push(hint);
    }
  }
  return found;
}

/**
 * ============================================================================
 * BUDGET STATE NORMALIZATION, TRAVELER COUNTS & ANALYTICS
 * ============================================================================
 */
export function inferBudgetCategory(item) {
  if (item?.category) {
    const resolved = resolveCategoryKey(item.category);
    if (resolved && resolved !== 'stop') return resolved;
    if (item.category === 'stop' || item.category === 'other') return 'stop';
  }
  const lbl = String(item?.label || '').toLowerCase();
  if (/hotel|stay|resort|lodg|airbnb|motel|room|night/.test(lbl)) return 'hotel';
  if (/flight|air|plane|baggage|airport/.test(lbl)) return 'flight';
  if (/food|din|meal|lunch|dinner|breakfast|snack|coffee|restaurant/.test(lbl)) return 'food';
  if (/gas|park|fuel|car|drive|uber|lyft|transit|toll|rental/.test(lbl)) return 'drive';
  if (/ticket|activit|zoo|tram|museum|pass|tour|farm|entry|show/.test(lbl)) return 'ticket';
  if (/shop|souvenir|gift|merch|clothes/.test(lbl)) return 'shopping';
  return 'stop';
}

function buildDefaultTravelersFromCounts(adults = 2, kids = 0, infants = 0) {
  const list = [];
  const palette = Object.keys(TRAVELER_COLORS);
  let colorIdx = 0;
  const aCount = Math.max(1, Number(adults) || 1);
  const kCount = Math.max(0, Number(kids) || 0);
  const iCount = Math.max(0, Number(infants) || 0);

  for (let i = 1; i <= aCount; i++) {
    list.push({
      id: `trv-a-${i}`,
      name: `Adult ${i}`,
      group: 'adult',
      color: palette[colorIdx++ % palette.length],
      address: '',
      estShare: null,
      dietary: '',
      gearNeeds: '',
      loyalty: '',
      notes: '',
      docReady: false
    });
  }
  for (let i = 1; i <= kCount; i++) {
    list.push({
      id: `trv-k-${i}`,
      name: `Kid ${i}`,
      group: 'kid',
      color: palette[colorIdx++ % palette.length],
      address: '',
      estShare: null,
      dietary: '',
      gearNeeds: '',
      loyalty: '',
      notes: '',
      docReady: false
    });
  }
  for (let i = 1; i <= iCount; i++) {
    list.push({
      id: `trv-i-${i}`,
      name: iCount === 1 ? 'Baby' : `Infant ${i}`,
      group: 'infant',
      color: palette[colorIdx++ % palette.length],
      address: '',
      estShare: null,
      dietary: '',
      gearNeeds: 'Car seat · Stroller',
      loyalty: '',
      notes: '',
      docReady: false
    });
  }
  return list;
}

export function getTravelerCounts(budget = appStore.state?.budget) {
  const travelers = Array.isArray(budget?.travelers) ? budget.travelers : [];
  if (travelers.length === 0) {
    return {
      adults: Number(budget?.adults) || 0,
      kids: Number(budget?.kids) || 0,
      infants: Number(budget?.infants) || 0,
      total: (Number(budget?.adults) || 0) + (Number(budget?.kids) || 0) + (Number(budget?.infants) || 0)
    };
  }
  const adults = travelers.filter((t) => t.group === 'adult').length;
  const kids = travelers.filter((t) => t.group === 'kid').length;
  const infants = travelers.filter((t) => t.group === 'infant').length;
  return { adults, kids, infants, total: travelers.length };
}

function syncTravelerCountsOnBudget(budget) {
  if (!budget) return;
  const counts = getTravelerCounts(budget);
  budget.adults = counts.adults;
  budget.kids = counts.kids;
  budget.infants = counts.infants;
}

export function normalizeBudgetState(rawBudget, baseBudget) {
  const base = baseBudget || {
    homeCurrency: 'USD',
    tripCurrency: '',
    tripCurrencies: [],
    customCurrencies: [],
    manualRate: null,
    manualRates: {},
    foreignFeePct: 0,
    defaultTaxPct: 0,
    defaultTipPct: 0,
    adults: 2,
    kids: 0,
    infants: 0,
    travelers: [],
    items: []
  };

  const customCurrencies = Array.isArray(rawBudget?.customCurrencies)
    ? rawBudget.customCurrencies.map(sanitizeCustomCurrency).filter(Boolean)
    : (Array.isArray(base.customCurrencies) ? base.customCurrencies.map(sanitizeCustomCurrency).filter(Boolean) : []);

  const validCurMap = { ...CURRENCY_META };
  customCurrencies.forEach((c) => { validCurMap[c.code] = c; });

  const rawHome = String(rawBudget?.homeCurrency || base.homeCurrency || 'USD').toUpperCase();
  const homeCurrency = validCurMap[rawHome] ? rawHome : 'USD';

  // Build deduplicated multi-country tripCurrencies[] while preserving backwards compatibility with tripCurrency
  const seenTripCurs = new Set();
  const tripCurrencies = [];
  const pushTripCur = (rawCode) => {
    const c = String(rawCode || '').toUpperCase().trim();
    if (!c || c === homeCurrency || !validCurMap[c] || seenTripCurs.has(c)) return;
    seenTripCurs.add(c);
    tripCurrencies.push(c);
  };
  if (Array.isArray(rawBudget?.tripCurrencies)) {
    rawBudget.tripCurrencies.forEach(pushTripCur);
  }
  if (rawBudget?.tripCurrency) {
    pushTripCur(rawBudget.tripCurrency);
  }
  const tripCurrency = tripCurrencies[0] || '';

  // Per-currency manual rate locks (migrates legacy manualRate to primary tripCurrency)
  const manualRates = {};
  if (rawBudget?.manualRates && typeof rawBudget.manualRates === 'object') {
    Object.entries(rawBudget.manualRates).forEach(([k, v]) => {
      const code = String(k || '').toUpperCase().trim();
      const num = Number(v);
      if (code && code !== homeCurrency && validCurMap[code] && Number.isFinite(num) && num > 0) {
        manualRates[code] = num;
      }
    });
  }
  if (Number(rawBudget?.manualRate) > 0 && tripCurrency && !manualRates[tripCurrency]) {
    manualRates[tripCurrency] = Number(rawBudget.manualRate);
  }
  const manualRate = (tripCurrency && manualRates[tripCurrency]) ? manualRates[tripCurrency] : null;

  const rawTravelers = Array.isArray(rawBudget?.travelers) && rawBudget.travelers.length > 0
    ? rawBudget.travelers.map((t, idx) => {
        const group = TRAVELER_GROUPS[t?.group] ? t.group : 'adult';
        const isAdult = group === 'adult';
        return {
          id: t?.id || uid('trv'),
          name: String(t?.name || `Traveler ${idx + 1}`).trim(),
          group,
          color: TRAVELER_COLORS[t?.color] ? t.color : Object.keys(TRAVELER_COLORS)[idx % 6],
          address: String(t?.address || '').trim(),
          estShare: (isAdult && t?.estShare !== null && t?.estShare !== '' && t?.estShare !== undefined && Number.isFinite(Number(t.estShare)))
            ? Math.max(0, Number(t.estShare))
            : null,
          dietary: String(t?.dietary || '').trim(),
          gearNeeds: String(t?.gearNeeds || '').trim(),
          loyalty: String(t?.loyalty || '').trim(),
          notes: String(t?.notes || '').trim(),
          docReady: Boolean(t?.docReady)
        };
      })
    : buildDefaultTravelersFromCounts(
        rawBudget?.adults ?? base.adults ?? 2,
        rawBudget?.kids ?? base.kids ?? 0,
        rawBudget?.infants ?? base.infants ?? 0
      );

  const travelerById = new Map(rawTravelers.map((t) => [t.id, t]));

  const rawItems = Array.isArray(rawBudget?.items) ? rawBudget.items : (base.items || []);
  const items = rawItems.map((it) => {
    const rawItemCur = String(it?.currency || homeCurrency).toUpperCase();
    const itemCurrency = validCurMap[rawItemCur] ? rawItemCur : homeCurrency;

    const finalEntries = Array.isArray(it?.finalEntries)
      ? it.finalEntries.map((e) => {
          const rawECur = String(e?.currency || itemCurrency).toUpperCase();
          const eCur = validCurMap[rawECur] ? rawECur : itemCurrency;
          const rawAssignees = Array.isArray(e?.assigneeIds) ? e.assigneeIds.filter(Boolean) : [];
          let forTravelerId = String(e?.forTravelerId || '').trim();

          // Migrate any legacy kid/infant assignee to forTravelerId so Adults always carry the share cleanly
          const adultAssignees = [];
          rawAssignees.forEach((id) => {
            const trv = travelerById.get(id);
            if (trv && trv.group !== 'adult') {
              if (!forTravelerId) forTravelerId = id;
            } else {
              adultAssignees.push(id);
            }
          });

          return {
            id: e?.id || uid('fe'),
            detail: String(e?.detail || '').trim() || 'Receipt',
            amount: Math.max(0, Number(e?.amount) || 0),
            currency: eCur,
            assigneeIds: adultAssignees,
            forTravelerId,
            paidById: String(e?.paidById || '').trim()
          };
        })
      : [];

    return {
      ...it,
      id: it?.id || uid('cost'),
      category: inferBudgetCategory(it),
      label: String(it?.label || 'Expense').trim(),
      currency: itemCurrency,
      estimated: Math.max(0, Number(it?.estimated) || 0),
      final: (it?.final !== null && it?.final !== '' && it?.final !== undefined && Number.isFinite(Number(it.final)))
        ? Math.max(0, Number(it.final))
        : null,
      finalEntries,
      note: String(it?.note || '').trim(),
      assigneeIds: Array.isArray(it?.assigneeIds) ? it.assigneeIds.filter(Boolean) : [],
      paidById: String(it?.paidById || '').trim(),
      sourceType: ['booki', 'schedule'].includes(it?.sourceType) ? it.sourceType : 'manual',
      sourceId: it?.sourceId || '',
      sourceDayId: it?.sourceDayId || '',
      sourceBadge: String(it?.sourceBadge || '').trim(),
      isExcluded: Boolean(it?.isExcluded)
    };
  });

  const normalized = {
    homeCurrency,
    tripCurrency,
    tripCurrencies,
    customCurrencies,
    manualRate,
    manualRates,
    foreignFeePct: Math.max(0, Math.min(15, Number(rawBudget?.foreignFeePct) || 0)),
    defaultTaxPct: Math.max(0, Math.min(30, Number(rawBudget?.defaultTaxPct) || 0)),
    defaultTipPct: Math.max(0, Math.min(40, Number(rawBudget?.defaultTipPct) || 0)),
    adults: 0,
    kids: 0,
    infants: 0,
    travelers: rawTravelers,
    items
  };

  syncTravelerCountsOnBudget(normalized);
  return normalized;
}

/**
 * Raw Final Cost in Item's Native Currency
 */
export function getItemFinalCost(item, budget = appStore.state?.budget) {
  if (!item) return null;
  const home = budget?.homeCurrency || 'USD';
  const itemCur = item.currency || home;

  if (Array.isArray(item.finalEntries) && item.finalEntries.length > 0) {
    const allSameCur = item.finalEntries.every((e) => (e.currency || itemCur) === itemCur);
    if (allSameCur) {
      return item.finalEntries.reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
    }
    const homeSum = item.finalEntries.reduce(
      (sum, entry) => sum + convertToHomeCurrency(entry.amount, entry.currency || itemCur, budget),
      0
    );
    const { rate } = getEffectiveExchangeRate(home, itemCur, budget);
    return homeSum * rate;
  }

  if (item.final !== null && item.final !== '' && item.final !== undefined && !Number.isNaN(Number(item.final))) {
    return Number(item.final);
  }
  return null;
}

export function getItemHomeTotals(item, budget = appStore.state?.budget) {
  const homeCur = budget?.homeCurrency || 'USD';
  const itemCur = item?.currency || homeCur;
  const estHome = convertToHomeCurrency(Number(item?.estimated) || 0, itemCur, budget);

  let finHome = null;
  if (Array.isArray(item?.finalEntries) && item.finalEntries.length > 0) {
    finHome = item.finalEntries.reduce(
      (sum, entry) => sum + convertToHomeCurrency(entry.amount, entry.currency || itemCur, budget),
      0
    );
  } else if (item?.final !== null && item?.final !== '' && item?.final !== undefined && !Number.isNaN(Number(item.final))) {
    finHome = convertToHomeCurrency(Number(item.final), itemCur, budget);
  }

  return { estHome, finHome, itemCur, homeCur };
}

/**
 * Full Budget Analytics:
 * - Blended Projection (Final + Remaining Estimated)
 * - Adults-Only Per-Person Calculation & Est. Share (Excludes Kids & Infants)
 * - Complete Traveler Breakdown (Includes ALL Travelers: Adults' shares + Kids/Infants' Direct spend)
 */
export function getBudgetAnalytics(trip = appStore.state) {
  const budget = trip?.budget || normalizeBudgetState(null, null);
  const homeCur = budget.homeCurrency || 'USD';
  const tripCurrencies = getActiveTripCurrencies(budget);
  const tripCur = tripCurrencies[0] || '';
  const items = Array.isArray(budget.items) ? budget.items : [];
  const activeItems = items.filter((i) => !i.isExcluded);
  const travelers = Array.isArray(budget.travelers) ? budget.travelers : [];
  const allCats = getAllCategories();

  let estTotalHome = 0;
  let finTotalHome = 0;
  let projectedTotalHome = 0;
  let itemsWithFinalCount = 0;
  let syncedBookiCount = 0;
  let syncedScheduleCount = 0;

  const categoryTotals = new Map();

  activeItems.forEach((item) => {
    const { estHome, finHome } = getItemHomeTotals(item, budget);
    estTotalHome += estHome;
    if (finHome !== null) {
      finTotalHome += finHome;
      projectedTotalHome += finHome;
      itemsWithFinalCount++;
    } else {
      projectedTotalHome += estHome;
    }
    if (item.sourceType === 'booki') syncedBookiCount++;
    if (item.sourceType === 'schedule') syncedScheduleCount++;

    const catKey = inferBudgetCategory(item);
    const prev = categoryTotals.get(catKey) || { key: catKey, meta: allCats[catKey] || getCategoryMeta(catKey), estHome: 0, finHome: 0, activeBasis: 0 };
    prev.estHome += estHome;
    if (finHome !== null) prev.finHome += finHome;
    prev.activeBasis += finHome !== null ? finHome : estHome;
    categoryTotals.set(catKey, prev);
  });

  const basisTotal = Array.from(categoryTotals.values()).reduce((s, c) => s + c.activeBasis, 0);
  const categoryBreakdown = Array.from(categoryTotals.values())
    .filter((c) => c.activeBasis > 0)
    .sort((a, b) => b.activeBasis - a.activeBasis)
    .map((c) => ({
      ...c,
      pct: basisTotal > 0 ? Math.max(2, Math.round((c.activeBasis / basisTotal) * 100)) : 0
    }));

  const dayCount = Math.max(1, (trip?.days || []).length);
  const adultTravelers = travelers.filter((t) => t.group === 'adult');
  const payingPool = adultTravelers.length > 0 ? adultTravelers : travelers;
  const payingAdultCount = Math.max(1, adultTravelers.length || Number(budget.adults) || 1);
  const hasBlendedProjection = itemsWithFinalCount > 0 && itemsWithFinalCount < activeItems.length;

  // Blended Final + Remaining Estimated divided by Adults only & Days
  const perDayHome = projectedTotalHome / dayCount;
  const perPersonAvgHome = projectedTotalHome / payingAdultCount;

  // Per-Adult Split & Settle-Up Math (Excludes Kids & Infants from Est. Share)
  const adultMap = new Map();
  payingPool.forEach((t) => {
    const isAdult = t.group === 'adult';
    adultMap.set(t.id, {
      traveler: t,
      directShare: 0,
      sharedPortion: 0,
      calculatedShare: 0,
      customEstShare: (isAdult && t.estShare !== null && t.estShare !== '' && t.estShare !== undefined && Number.isFinite(Number(t.estShare)))
        ? Math.max(0, Number(t.estShare))
        : null,
      totalShare: 0,
      totalPaid: 0,
      netBalance: 0,
      entryCount: 0
    });
  });

  const payingIds = payingPool.map((t) => t.id);

  // Track Direct "For" spend across ALL travelers (especially Kids & Infants/Toddlers)
  const spentForByTraveler = new Map();
  travelers.forEach((t) => {
    spentForByTraveler.set(t.id, { traveler: t, totalForHome: 0, count: 0 });
  });

  const allocateCost = (homeAmount, assigneeIds, paidById, forTravelerId = '') => {
    if (homeAmount <= 0) return;

    if (forTravelerId && spentForByTraveler.has(forTravelerId)) {
      const rec = spentForByTraveler.get(forTravelerId);
      rec.totalForHome += homeAmount;
      rec.count += 1;
    }

    if (payingIds.length === 0) return;

    const validAdultAssignees = (Array.isArray(assigneeIds) ? assigneeIds : []).filter((id) => adultMap.has(id));
    const recipients = validAdultAssignees.length > 0 ? validAdultAssignees : payingIds;
    const isDirect = validAdultAssignees.length === 1;
    const perHead = homeAmount / recipients.length;

    recipients.forEach((id) => {
      const rec = adultMap.get(id);
      if (!rec) return;
      if (isDirect) rec.directShare += perHead;
      else rec.sharedPortion += perHead;
      rec.calculatedShare += perHead;
      rec.entryCount += 1;
    });

    if (paidById && adultMap.has(paidById)) {
      adultMap.get(paidById).totalPaid += homeAmount;
    }
  };

  let trackedPaidTotal = 0;

  activeItems.forEach((item) => {
    const itemCur = item.currency || homeCur;
    const entries = Array.isArray(item.finalEntries) ? item.finalEntries : [];

    if (entries.length > 0) {
      entries.forEach((entry) => {
        const homeAmt = convertToHomeCurrency(entry.amount, entry.currency || itemCur, budget);
        const payer = entry.paidById || item.paidById || '';
        const assignees = entry.assigneeIds?.length ? entry.assigneeIds : item.assigneeIds;
        if (payer && adultMap.has(payer)) trackedPaidTotal += homeAmt;
        allocateCost(homeAmt, assignees, payer, entry.forTravelerId || '');
      });
    } else {
      const { estHome, finHome } = getItemHomeTotals(item, budget);
      const amountToSplit = finHome !== null ? finHome : estHome;
      const payer = item.paidById || '';
      if (finHome !== null && payer && adultMap.has(payer)) trackedPaidTotal += finHome;
      allocateCost(amountToSplit, item.assigneeIds, finHome !== null ? payer : '', '');
    }
  });

  const travelerSplits = Array.from(adultMap.values()).map((r) => {
    const effectiveShare = r.customEstShare !== null ? r.customEstShare : r.calculatedShare;
    return {
      ...r,
      totalShare: effectiveShare,
      netBalance: r.totalPaid - effectiveShare
    };
  });

  const adultSplitById = new Map(travelerSplits.map((s) => [s.traveler.id, s]));

  // Complete Spend Breakdown covering ALL travelers (Adults + Kids + Infants)
  const allTravelerBreakdowns = travelers.map((t) => {
    const forRec = spentForByTraveler.get(t.id) || { totalForHome: 0, count: 0 };
    const isAdult = t.group === 'adult';
    const adultSplit = adultSplitById.get(t.id) || null;

    if (isAdult && adultSplit) {
      return {
        traveler: t,
        isAdult: true,
        displayAmount: adultSplit.totalShare,
        directShare: adultSplit.directShare,
        sharedPortion: adultSplit.sharedPortion,
        customEstShare: adultSplit.customEstShare,
        totalPaid: adultSplit.totalPaid,
        netBalance: adultSplit.netBalance,
        forTotalHome: forRec.totalForHome,
        forCount: forRec.count
      };
    }

    // Kids & Infants: show Direct spend that Adults used for them (not included in Est. Share or Settle Up)
    return {
      traveler: t,
      isAdult: false,
      displayAmount: forRec.totalForHome,
      directShare: forRec.totalForHome,
      sharedPortion: 0,
      customEstShare: null,
      totalPaid: 0,
      netBalance: 0,
      forTotalHome: forRec.totalForHome,
      forCount: forRec.count
    };
  });

  const taggedForSummary = Array.from(spentForByTraveler.values())
    .filter((x) => x.totalForHome > 0)
    .sort((a, b) => b.totalForHome - a.totalForHome);

  // Greedy Minimal Settle-Up Transfers (Adults only)
  const settlements = [];
  if (trackedPaidTotal > 0.01 && travelerSplits.length > 1) {
    const debtors = travelerSplits
      .filter((t) => t.netBalance < -0.01)
      .map((t) => ({ traveler: t.traveler, amt: Math.abs(t.netBalance) }))
      .sort((a, b) => b.amt - a.amt);
    const creditors = travelerSplits
      .filter((t) => t.netBalance > 0.01)
      .map((t) => ({ traveler: t.traveler, amt: t.netBalance }))
      .sort((a, b) => b.amt - a.amt);

    let di = 0;
    let ci = 0;
    while (di < debtors.length && ci < creditors.length) {
      const payAmt = Math.min(debtors[di].amt, creditors[ci].amt);
      if (payAmt > 0.01) {
        settlements.push({
          from: debtors[di].traveler,
          to: creditors[ci].traveler,
          amount: payAmt
        });
      }
      debtors[di].amt -= payAmt;
      creditors[ci].amt -= payAmt;
      if (debtors[di].amt <= 0.01) di++;
      if (creditors[ci].amt <= 0.01) ci++;
    }
  }

  return {
    homeCur,
    tripCur,
    tripCurrencies,
    estTotalHome,
    finTotalHome,
    projectedTotalHome,
    hasBlendedProjection,
    itemsWithFinalCount,
    syncedBookiCount,
    syncedScheduleCount,
    dayCount,
    travelerCount: travelers.length,
    payingAdultCount,
    perDayHome,
    perPersonAvgHome,
    categoryBreakdown,
    travelerSplits,
    allTravelerBreakdowns,
    taggedForSummary,
    settlements,
    trackedPaidTotal
  };
}

/**
 * ============================================================================
 * TWO-WAY AUTO-SYNC ENGINE: BOOKI & DAY SCHEDULE → BUDGET ESTIMATOR
 * ============================================================================
 */
export function syncBudgetFromSources({ silent = false } = {}) {
  const trip = appStore.state;
  if (!trip || !trip.budget) return false;
  if (!Array.isArray(trip.budget.items)) trip.budget.items = [];

  const homeCur = trip.budget.homeCurrency || 'USD';
  const existingByKey = new Map();
  trip.budget.items.forEach((it) => {
    if (it.sourceType && it.sourceType !== 'manual' && it.sourceId) {
      existingByKey.set(`${it.sourceType}:${it.sourceId}`, it);
    }
  });

  const activeSourceKeys = new Set();
  let changed = false;

  const upsertSyncedRow = ({
    sourceType,
    sourceId,
    sourceDayId = '',
    sourceBadge,
    category,
    label,
    currency,
    estimated,
    finalCost,
    note,
    assigneeIds = [],
    paidById = '',
    isExcluded = false
  }) => {
    const key = `${sourceType}:${sourceId}`;
    activeSourceKeys.add(key);

    const existing = existingByKey.get(key);
    const safeCat = resolveCategoryKey(category);
    const rawCur = String(currency || homeCur).toUpperCase();
    const safeCur = isValidCurrencyCode(rawCur, trip.budget) ? rawCur : homeCur;
    const safeEst = Math.max(0, Number(estimated) || 0);
    const hasFin = finalCost !== null && finalCost !== '' && finalCost !== undefined && Number.isFinite(Number(finalCost)) && Number(finalCost) >= 0;
    const safeFin = hasFin ? Number(finalCost) : null;

    if (existing) {
      const hadEntries = Array.isArray(existing.finalEntries) && existing.finalEntries.length > 0;
      const nextFinal = hadEntries ? getItemFinalCost(existing, trip.budget) : safeFin;

      if (
        existing.category !== safeCat ||
        existing.label !== label ||
        existing.currency !== safeCur ||
        existing.estimated !== safeEst ||
        (!hadEntries && existing.final !== nextFinal) ||
        existing.note !== note ||
        existing.sourceDayId !== sourceDayId ||
        existing.sourceBadge !== sourceBadge ||
        existing.isExcluded !== isExcluded
      ) {
        existing.category = safeCat;
        existing.label = label;
        existing.currency = safeCur;
        existing.estimated = safeEst;
        if (!hadEntries) existing.final = nextFinal;
        existing.note = note;
        existing.sourceDayId = sourceDayId;
        existing.sourceBadge = sourceBadge;
        existing.isExcluded = isExcluded;
        if (assigneeIds.length && !existing.assigneeIds?.length) existing.assigneeIds = [...assigneeIds];
        if (paidById && !existing.paidById) existing.paidById = paidById;
        changed = true;
      }
    } else {
      trip.budget.items.push({
        id: uid('cost'),
        category: safeCat,
        label,
        currency: safeCur,
        estimated: safeEst,
        final: safeFin,
        finalEntries: [],
        note,
        assigneeIds: [...assigneeIds],
        paidById,
        sourceType,
        sourceId,
        sourceDayId,
        sourceBadge,
        isExcluded
      });
      changed = true;
    }
  };

  // 1. Sync Booki Bookings
  (trip.reservations || []).forEach((res) => {
    const hasCost = (Number(res?.estimatedCost) > 0) || (res?.finalCost !== null && res?.finalCost !== '' && res?.finalCost !== undefined && Number(res?.finalCost) >= 0);
    if (!res?.syncToBudget || !hasCost) return;

    const statusTag = res.status === 'cancelled'
      ? 'Booki · Cancelled'
      : res.status === 'confirmed'
        ? 'Booki · Confirmed'
        : 'Booki';

    upsertSyncedRow({
      sourceType: 'booki',
      sourceId: res.id,
      sourceBadge: statusTag,
      category: res.type || 'hotel',
      label: res.title || 'Booking',
      currency: res.costCurrency || homeCur,
      estimated: Number(res.estimatedCost) || 0,
      finalCost: res.finalCost,
      note: [res.provider, res.checkIn].filter(Boolean).join(' · '),
      assigneeIds: Array.isArray(res.assigneeIds) ? res.assigneeIds : [],
      paidById: res.paidById || '',
      isExcluded: res.status === 'cancelled'
    });
  });

  // 2. Sync Day Schedule Stops
  (trip.days || []).forEach((day, dIdx) => {
    const dayTag = `Day ${dIdx + 1}`;
    (day.events || []).forEach((ev) => {
      const hasCost = (Number(ev?.estimatedCost) > 0) || (ev?.finalCost !== null && ev?.finalCost !== '' && ev?.finalCost !== undefined && Number(ev?.finalCost) >= 0);
      if (!ev?.syncToBudget || !hasCost) return;

      const shortTitle = String(ev.text || 'Itinerary Stop').trim();
      const label = shortTitle.length > 52 ? `${shortTitle.slice(0, 50).trim()}…` : shortTitle;

      upsertSyncedRow({
        sourceType: 'schedule',
        sourceId: ev.id,
        sourceDayId: day.id,
        sourceBadge: `${dayTag} · ${day.shortDay || ''}`.replace(/ · $/, ''),
        category: ev.category || 'stop',
        label,
        currency: ev.costCurrency || homeCur,
        estimated: Number(ev.estimatedCost) || 0,
        finalCost: ev.finalCost,
        note: [ev.time, ev.location].filter(Boolean).join(' · '),
        assigneeIds: Array.isArray(ev.assigneeIds) ? ev.assigneeIds : [],
        paidById: ev.paidById || '',
        isExcluded: false
      });
    });
  });

  // 3. Remove orphaned synced items
  const beforeLen = trip.budget.items.length;
  trip.budget.items = trip.budget.items.filter((it) => {
    if (!it.sourceType || it.sourceType === 'manual') return true;
    return activeSourceKeys.has(`${it.sourceType}:${it.sourceId}`);
  });
  if (trip.budget.items.length !== beforeLen) changed = true;

  if (changed && !silent) {
    renderBudget();
  }
  return changed;
}

/**
 * Two-Way Jump: Scroll & Pulse a Specific Budget Row from Booki or Day Schedule
 */
export function scrollToBudgetRow(sourceType, sourceId) {
  const items = appStore.state?.budget?.items || [];
  const target = items.find((i) => i.sourceType === sourceType && i.sourceId === sourceId);
  if (!target) return;

  appStore.budgetActiveTab = 'expenses';
  appStore.budgetSourceFilter = 'all';
  appStore.expandedBudgetIds.add(target.id);
  appStore.justHighlightedBudgetId = target.id;
  renderBudget();

  requestAnimationFrame(() => {
    const el = document.querySelector(`[data-budget-row-id="${target.id}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('sync-jump-pulse');
      void el.offsetWidth;
      el.classList.add('sync-jump-pulse');
    }
    setTimeout(() => {
      if (appStore.justHighlightedBudgetId === target.id) {
        appStore.justHighlightedBudgetId = null;
      }
    }, 1500);
  });
}

export function setBudgetActiveTab(tabKey) {
  if (!['expenses', 'travelers', 'split'].includes(tabKey)) return;
  appStore.budgetActiveTab = tabKey;
  renderBudget();
}

export function setBudgetSourceFilter(filterKey) {
  if (!['all', 'manual', 'booki', 'schedule'].includes(filterKey)) return;
  appStore.budgetSourceFilter = filterKey;
  renderBudget();
}

/**
 * Helper: Format multi-currency conversion summary string (e.g. "≈ ¥138,000 · ≈ €846")
 */
function formatMultiTripConversions(homeAmount, tripCurrencies, budget, { compact = true, maxShown = 3 } = {}) {
  if (!Array.isArray(tripCurrencies) || tripCurrencies.length === 0) return '';
  const shown = tripCurrencies.slice(0, maxShown).map((code) => {
    const val = convertHomeToCurrency(homeAmount, code, budget);
    return val !== null ? `≈ ${formatMoney(val, code, { compact, budget })}` : '';
  }).filter(Boolean);
  if (tripCurrencies.length > maxShown) {
    shown.push(`+${tripCurrencies.length - maxShown}`);
  }
  return shown.join(' · ');
}

/**
 * ============================================================================
 * LIVE TOTALS, BLENDED PROJECTION & HERO BUDGET PILL UPDATER
 * ============================================================================
 */
export function updateRowDiffBadge(row) {
  const badgeEl = document.querySelector(`[data-diff-badge="${row.id}"]`);
  if (!badgeEl) return;
  const budget = appStore.state.budget;
  const { estHome, finHome, homeCur } = getItemHomeTotals(row, budget);
  if (finHome === null) {
    badgeEl.innerHTML = '';
    return;
  }
  badgeEl.classList.remove('hidden');
  const diff = finHome - estHome;
  if (Math.abs(diff) < 0.01) {
    badgeEl.innerHTML = `<span class="text-[10px] font-semibold text-sky-300">Exact match</span>`;
  } else if (diff < 0) {
    badgeEl.innerHTML = `<span class="text-[10px] font-semibold text-emerald-300">−${esc(formatMoney(Math.abs(diff), homeCur))} saved</span>`;
  } else {
    badgeEl.innerHTML = `<span class="text-[10px] font-semibold text-rose-300">+${esc(formatMoney(diff, homeCur))} over</span>`;
  }
}

export function updateBudgetTotals(animateFinal = false) {
  const analytics = getBudgetAnalytics(appStore.state);
  const budget = appStore.state.budget;
  const {
    homeCur,
    tripCurrencies,
    estTotalHome,
    finTotalHome,
    projectedTotalHome,
    hasBlendedProjection,
    perPersonAvgHome,
    perDayHome,
    dayCount,
    itemsWithFinalCount
  } = analytics;

  const fmtEst = formatMoney(estTotalHome, homeCur);
  const fmtFin = formatMoney(finTotalHome, homeCur);

  const heroBudgetEl = document.getElementById('heroBudgetMini');
  const heroFinalEl = document.getElementById('heroFinalMini');
  if (heroBudgetEl) {
    heroBudgetEl.innerHTML = `${esc(fmtEst)} <span class="text-[11px] font-medium text-white/60">est.</span>`;
  }
  if (heroFinalEl) {
    heroFinalEl.innerHTML = `${esc(fmtFin)} <span class="text-[11px] font-medium text-sky-300/80">final</span>`;
  }

  const kpiEstEl = document.getElementById('kpiEstTotal');
  const kpiFinEl = document.getElementById('kpiFinTotal');
  const kpiDiffEl = document.getElementById('kpiBudgetDiff');
  const kpiTripEstEl = document.getElementById('kpiTripEstConv');
  const kpiTripFinEl = document.getElementById('kpiTripFinConv');
  const kpiPerPersonEl = document.getElementById('kpiPerPersonVal');
  const kpiPerDayEl = document.getElementById('kpiPerDayVal');
  const kpiProjNoteEl = document.getElementById('kpiProjectedNote');

  if (kpiEstEl) kpiEstEl.textContent = fmtEst;
  if (kpiFinEl) {
    kpiFinEl.textContent = fmtFin;
    if (animateFinal) {
      kpiFinEl.classList.remove('animate-budgetPop');
      void kpiFinEl.offsetWidth;
      kpiFinEl.classList.add('animate-budgetPop');
    }
  }

  if (kpiPerPersonEl) {
    kpiPerPersonEl.textContent = formatMoney(perPersonAvgHome, homeCur, { compact: true });
  }
  if (kpiPerDayEl) {
    kpiPerDayEl.textContent = `${formatMoney(perDayHome, homeCur, { compact: true })} / day`;
  }
  if (kpiProjNoteEl) {
    kpiProjNoteEl.textContent = hasBlendedProjection
      ? `Proj. ${formatMoney(projectedTotalHome, homeCur, { compact: true })}`
      : `${dayCount} day${dayCount === 1 ? '' : 's'}`;
  }

  if (tripCurrencies.length > 0) {
    const estConv = formatMultiTripConversions(estTotalHome, tripCurrencies, budget, { compact: tripCurrencies.length > 1, maxShown: 3 });
    const finConv = formatMultiTripConversions(finTotalHome, tripCurrencies, budget, { compact: true, maxShown: 2 });
    if (kpiTripEstEl && estConv) kpiTripEstEl.textContent = estConv;
    if (kpiTripFinEl && finConv) kpiTripFinEl.textContent = finConv;
  }

  if (kpiDiffEl) {
    if (itemsWithFinalCount === 0) {
      kpiDiffEl.className = 'text-[11px] text-white/50 truncate';
      kpiDiffEl.textContent = 'Enter final costs to compare';
    } else {
      const diff = finTotalHome - estTotalHome;
      const absFmt = formatMoney(Math.abs(diff), homeCur);
      if (Math.abs(diff) < 0.01) {
        kpiDiffEl.className = 'text-[11px] font-semibold text-sky-300 truncate';
        kpiDiffEl.textContent = 'Right on estimated budget';
      } else if (diff < 0) {
        kpiDiffEl.className = 'text-[11px] font-semibold text-emerald-300 truncate';
        kpiDiffEl.textContent = `${absFmt} under estimate`;
      } else {
        kpiDiffEl.className = 'text-[11px] font-semibold text-rose-300 truncate';
        kpiDiffEl.textContent = `${absFmt} over estimate`;
      }
    }
  }
}

/**
 * ============================================================================
 * FINANCIAL COMMAND CENTER RENDERERS (KPIs · Category Bar · 3 Tabs)
 * ============================================================================
 */
function renderAutoSuggestBanner(budget) {
  const banner = document.getElementById('budgetAutoSuggestBanner');
  if (!banner) return;

  const tripId = appStore.state?.id || '';
  if (fxStore.dismissedSuggestTripId.has(tripId)) {
    banner.classList.add('hidden');
    return;
  }

  const suggestions = detectSuggestedTripCurrencies(appStore.state);
  if (suggestions.length === 0) {
    banner.classList.add('hidden');
    return;
  }

  const countryList = suggestions.map((s) => s.label).join(' & ');
  const codeList = suggestions.map((s) => s.code).join(', ');
  banner.classList.remove('hidden');
  banner.innerHTML = `
    <div class="rounded-2xl bg-gradient-to-r from-sky-500/18 via-indigo-500/14 to-orange-500/16 border border-sky-400/35 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 animate-slideDown">
      <div class="flex items-center gap-2.5 text-xs text-white/90 min-w-0">
        <span class="text-sky-300 shrink-0">${ICONS.currency}</span>
        <span>Traveling to <strong class="text-sky-200">${esc(countryList)}</strong>? Enable live <strong class="text-white">${esc(codeList)}</strong> conversion for this trip.</span>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button type="button" id="applySuggestCurBtn" class="px-3 py-1 rounded-xl bg-sky-500/30 hover:bg-sky-500/45 border border-sky-300/50 text-xs font-semibold text-white transition-all cursor-pointer">
          Enable ${esc(codeList)}
        </button>
        <button type="button" id="dismissSuggestCurBtn" class="p-1 rounded-lg text-white/50 hover:text-white cursor-pointer" title="Dismiss">${ICONS.close}</button>
      </div>
    </div>
  `;

  document.getElementById('applySuggestCurBtn')?.addEventListener('click', () => {
    const existing = getActiveTripCurrencies(budget);
    const next = [...existing];
    suggestions.forEach((s) => {
      if (!next.includes(s.code)) next.push(s.code);
    });
    budget.tripCurrencies = next;
    budget.tripCurrency = next[0] || '';
    renderBudget();
    refreshExchangeRates(true);
    scheduleCloudSave();
    showToast(`Added trip currenc${suggestions.length > 1 ? 'ies' : 'y'}: ${codeList}`);
  });

  document.getElementById('dismissSuggestCurBtn')?.addEventListener('click', () => {
    fxStore.dismissedSuggestTripId.add(tripId);
    banner.classList.add('hidden');
  });
}

function renderKpiStrip(analytics) {
  const grid = document.getElementById('budgetKpiGrid');
  if (!grid) return;

  const budget = appStore.state.budget;
  const {
    homeCur,
    tripCurrencies,
    estTotalHome,
    finTotalHome,
    projectedTotalHome,
    hasBlendedProjection,
    itemsWithFinalCount,
    perDayHome,
    perPersonAvgHome,
    dayCount,
    payingAdultCount
  } = analytics;

  const pctSpent = estTotalHome > 0 && itemsWithFinalCount > 0
    ? Math.min(100, Math.round((finTotalHome / estTotalHome) * 100))
    : 0;
  const isOver = itemsWithFinalCount > 0 && estTotalHome > 0 && finTotalHome > estTotalHome;

  const estConvText = formatMultiTripConversions(estTotalHome, tripCurrencies, budget, { compact: tripCurrencies.length > 1, maxShown: 3 });
  const finConvText = formatMultiTripConversions(finTotalHome, tripCurrencies, budget, { compact: true, maxShown: 2 });
  const adultBadgeText = `${payingAdultCount} Adult${payingAdultCount === 1 ? '' : 's'}`;

  let fxTitleText = `${homeCur} Only`;
  let fxSubText = 'Add 1 or more trip currencies';
  let fxStatusBadge = 'Set ↗';

  if (tripCurrencies.length === 1) {
    const c = tripCurrencies[0];
    const fxInfo = getEffectiveExchangeRate(homeCur, c, budget);
    fxTitleText = `${homeCur} → ${c}`;
    fxSubText = `1 ${homeCur} = ${fxInfo.rate >= 10 ? fxInfo.rate.toFixed(1) : fxInfo.rate.toFixed(3)} ${c}`;
    fxStatusBadge = fxInfo.isManual ? 'Custom' : fxInfo.isLive ? 'Live' : 'Est.';
  } else if (tripCurrencies.length > 1) {
    const shownCodes = tripCurrencies.slice(0, 3).join(' · ');
    fxTitleText = `${homeCur} → ${shownCodes}${tripCurrencies.length > 3 ? ` +${tripCurrencies.length - 3}` : ''}`;
    fxSubText = tripCurrencies.slice(0, 2).map((c) => {
      const fxInfo = getEffectiveExchangeRate(homeCur, c, budget);
      return `${fxInfo.rate >= 10 ? fxInfo.rate.toFixed(0) : fxInfo.rate.toFixed(2)} ${c}`;
    }).join(' · ');
    const anyManual = tripCurrencies.some((c) => getEffectiveExchangeRate(homeCur, c, budget).isManual);
    fxStatusBadge = anyManual ? `${tripCurrencies.length} FX · Mix` : `${tripCurrencies.length} Live`;
  }

  grid.innerHTML = `
    <!-- KPI 1: Estimated Budget -->
    <div class="budget-kpi-card rounded-2xl bg-white/[0.045] hover:bg-white/[0.08] border border-white/10 hover:border-orange-400/35 p-3.5 sm:p-4 transition-all duration-300">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[10px] font-bold uppercase tracking-wider text-orange-300">Estimated Total</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/35 border border-white/12 text-white/75">${esc(homeCur)}</span>
      </div>
      <div id="kpiEstTotal" class="text-xl sm:text-2xl font-bold text-white tracking-tight tabular-nums mt-1.5">
        ${esc(formatMoney(estTotalHome, homeCur))}
      </div>
      <div class="flex items-center justify-between gap-2 mt-1.5 text-[11px] text-white/55">
        <span id="kpiTripEstConv" class="truncate tabular-nums ${estConvText ? 'text-sky-200/85 font-medium' : ''}" title="${esc(estConvText)}">
          ${estConvText ? esc(estConvText) : `${budget.items.filter((i) => !i.isExcluded).length} active items`}
        </span>
        ${budget.foreignFeePct > 0 && tripCurrencies.length > 0 ? `<span class="text-[10px] text-amber-300/90 shrink-0">+${budget.foreignFeePct}% FX</span>` : ''}
      </div>
    </div>

    <!-- KPI 2: Final Spent & Variance -->
    <div class="budget-kpi-card rounded-2xl bg-white/[0.045] hover:bg-white/[0.08] border border-white/10 hover:border-sky-400/35 p-3.5 sm:p-4 transition-all duration-300">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[10px] font-bold uppercase tracking-wider text-sky-300">Final Spent</span>
        <span class="text-[10px] font-bold tabular-nums ${isOver ? 'text-rose-300' : 'text-emerald-300'}">${itemsWithFinalCount > 0 ? `${pctSpent}%` : '—'}</span>
      </div>
      <div id="kpiFinTotal" class="text-xl sm:text-2xl font-bold bg-gradient-to-r from-orange-300 via-white to-sky-300 bg-clip-text text-transparent tracking-tight tabular-nums mt-1.5">
        ${esc(formatMoney(finTotalHome, homeCur))}
      </div>
      <div class="mt-2 space-y-1">
        <div class="h-1.5 w-full rounded-full bg-black/50 overflow-hidden">
          <div class="h-full rounded-full transition-all duration-500 ${isOver ? 'bg-gradient-to-r from-orange-400 to-rose-500' : 'bg-gradient-to-r from-emerald-400 to-sky-400'}" style="width: ${pctSpent}%;"></div>
        </div>
        <div class="flex items-center justify-between gap-2">
          <span id="kpiBudgetDiff" class="text-[11px] text-white/50 truncate">Enter final costs to compare</span>
          ${finConvText ? `<span id="kpiTripFinConv" class="text-[10px] text-sky-200/80 tabular-nums truncate max-w-[140px]" title="${esc(finConvText)}">${esc(finConvText)}</span>` : ''}
        </div>
      </div>
    </div>

    <!-- KPI 3: Live Blended Projection · Per Adult & Per Day -->
    <div
      title="Uses Final spent + remaining Estimated costs (${esc(formatMoney(projectedTotalHome, homeCur))}) divided by Adults only (Kids & Infants excluded)"
      class="budget-kpi-card rounded-2xl bg-white/[0.045] hover:bg-white/[0.08] border border-white/10 hover:border-emerald-400/35 p-3.5 sm:p-4 transition-all duration-300"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Per Person / Day</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 border border-emerald-400/30 text-emerald-200">${esc(adultBadgeText)}</span>
      </div>
      <div class="flex items-baseline gap-2 mt-1.5">
        <span id="kpiPerPersonVal" class="text-xl sm:text-2xl font-bold text-white tracking-tight tabular-nums">${esc(formatMoney(perPersonAvgHome, homeCur, { compact: true }))}</span>
        <span class="text-[11px] text-white/50">/ adult</span>
      </div>
      <div class="mt-1.5 flex items-center justify-between text-[11px] text-white/60 tabular-nums">
        <span id="kpiPerDayVal">${esc(formatMoney(perDayHome, homeCur, { compact: true }))} / day</span>
        <span id="kpiProjectedNote" class="${hasBlendedProjection ? 'text-sky-300/90 font-medium' : ''}">
          ${hasBlendedProjection ? `Proj. ${esc(formatMoney(projectedTotalHome, homeCur, { compact: true }))}` : `${dayCount} day${dayCount === 1 ? '' : 's'}`}
        </span>
      </div>
    </div>

    <!-- KPI 4: Multi-Country Currency & FX Settings Card -->
    <button
      type="button"
      data-open-currency-settings="1"
      class="budget-kpi-card text-left rounded-2xl bg-gradient-to-br from-sky-500/12 via-white/[0.04] to-indigo-500/14 hover:from-sky-500/20 hover:to-indigo-500/22 border border-sky-400/25 hover:border-sky-300/50 p-3.5 sm:p-4 transition-all duration-300 cursor-pointer group/fx"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="text-[10px] font-bold uppercase tracking-wider text-sky-200">Currency &amp; FX</span>
        <span class="text-sky-300 group-hover/fx:rotate-180 transition-transform duration-500">${ICONS.currency}</span>
      </div>
      <div class="text-base sm:text-lg font-bold text-white tracking-tight mt-1.5 truncate">
        ${esc(fxTitleText)}
      </div>
      <div class="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-white/65 tabular-nums">
        <span class="truncate">${esc(fxSubText)}</span>
        <span class="text-[10px] font-semibold text-sky-300 shrink-0">${esc(fxStatusBadge)}</span>
      </div>
    </button>
  `;

  grid.querySelector('[data-open-currency-settings]')?.addEventListener('click', openCurrencySettingsModal);
  updateBudgetTotals(false);
}

function renderCategorySpendBar(analytics) {
  const wrap = document.getElementById('budgetCategoryBarWrap');
  if (!wrap) return;

  const { categoryBreakdown, homeCur } = analytics;
  if (!categoryBreakdown || categoryBreakdown.length === 0) {
    wrap.classList.add('hidden');
    return;
  }

  wrap.classList.remove('hidden');

  const segmentsHtml = categoryBreakdown.map((c, idx) => `
    <div
      title="${esc(c.meta.label)}: ${esc(formatMoney(c.activeBasis, homeCur))} (${c.pct}%)"
      class="budget-cat-segment h-full transition-all duration-500"
      style="width: ${c.pct}%; background-color: ${c.meta.hex || '#38bdf8'}; animation-delay: ${idx * 45}ms;"
    ></div>
  `).join('');

  const legendHtml = categoryBreakdown.slice(0, 7).map((c) => `
    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/35 border border-white/10 text-[11px] text-white/80 tabular-nums">
      <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${c.meta.hex || '#38bdf8'};"></span>
      <span class="truncate max-w-[115px]">${esc(c.meta.shortLabel || c.meta.label)}</span>
      <span class="font-bold text-white">${c.pct}%</span>
    </span>
  `).join('');

  wrap.innerHTML = `
    <div class="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
      <div class="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-white/50">
        <span>Category Spending Mix</span>
        <span>${categoryBreakdown.length} active categor${categoryBreakdown.length === 1 ? 'y' : 'ies'}</span>
      </div>
      <div class="h-2.5 w-full rounded-full bg-white/10 overflow-hidden flex gap-[2px] p-[1px]">
        ${segmentsHtml}
      </div>
      <div class="flex flex-wrap items-center gap-1.5">${legendHtml}</div>
    </div>
  `;
}

function renderBudgetTabChrome(analytics) {
  const tabBar = document.getElementById('budgetTabBar');
  const activeTab = appStore.budgetActiveTab || 'expenses';
  const budget = appStore.state.budget;
  const { homeCur, tripCurrencies } = analytics;

  const splitBadge = tripCurrencies.length > 1
    ? `${tripCurrencies.length} FX`
    : tripCurrencies.length === 1
      ? `${homeCur}↔${tripCurrencies[0]}`
      : String(analytics.travelerCount);

  const tabs = [
    { key: 'expenses', label: 'Expenses', badge: String(budget.items.length) },
    { key: 'travelers', label: 'Travelers', badge: String(budget.travelers.length) },
    { key: 'split', label: 'Split & FX', badge: splitBadge }
  ];

  if (tabBar) {
    tabBar.innerHTML = tabs.map((t) => {
      const active = t.key === activeTab;
      return `
        <button
          type="button"
          data-budget-tab="${t.key}"
          class="budget-tab-btn inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold transition-all duration-200 cursor-pointer min-w-0 ${
            active
              ? 'bg-gradient-to-r from-orange-500/85 to-sky-500/85 text-white shadow-md border border-white/25'
              : 'bg-white/[0.06] sm:bg-transparent text-white/70 hover:text-white hover:bg-white/12 border border-white/10 sm:border-transparent'
          }"
        >
          <span class="truncate">${esc(t.label)}</span>
          <span class="px-1.5 py-0.2 rounded-full text-[9px] sm:text-[10px] font-bold tabular-nums shrink-0 ${active ? 'bg-black/25 text-white' : 'bg-white/10 text-white/70'}">${esc(t.badge)}</span>
        </button>
      `;
    }).join('');

    tabBar.querySelectorAll('[data-budget-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setBudgetActiveTab(btn.dataset.budgetTab));
    });
  }

  document.getElementById('budgetTabExpenses')?.classList.toggle('hidden', activeTab !== 'expenses');
  document.getElementById('budgetTabTravelers')?.classList.toggle('hidden', activeTab !== 'travelers');
  document.getElementById('budgetTabSplit')?.classList.toggle('hidden', activeTab !== 'split');
}

/**
 * TAB 1: EXPENSES (Separate Split [All Adults / Individual Adult] + For [Any Traveler e.g. Mylah])
 */
function renderExpensesTab(analytics) {
  const state = appStore.state;
  const budget = state.budget;
  const homeCur = budget.homeCurrency || 'USD';
  const allCurrencies = getAllCurrencies(budget);
  const activeTripCurs = getActiveTripCurrencies(budget);
  const travelers = Array.isArray(budget.travelers) ? budget.travelers : [];
  const adultTravelers = travelers.filter((t) => t.group === 'adult');
  const splitPool = adultTravelers.length > 0 ? adultTravelers : travelers;
  const travelerById = new Map(travelers.map((t) => [t.id, t]));

  const filterBar = document.getElementById('budgetSourceFilters');
  const rContainer = document.getElementById('budgetRowsContainer');
  if (!rContainer) return;

  const manualCount = budget.items.filter((i) => !i.sourceType || i.sourceType === 'manual').length;
  const bookiCount = budget.items.filter((i) => i.sourceType === 'booki').length;
  const scheduleCount = budget.items.filter((i) => i.sourceType === 'schedule').length;

  if (filterBar) {
    const activeFilter = appStore.budgetSourceFilter || 'all';
    const pills = [
      { key: 'all', label: 'All Costs', count: budget.items.length },
      { key: 'manual', label: 'Manual', count: manualCount },
      { key: 'booki', label: 'Booki', count: bookiCount },
      { key: 'schedule', label: 'Schedule', count: scheduleCount }
    ];

    filterBar.innerHTML = pills.map((p) => {
      const active = activeFilter === p.key;
      return `
        <button
          type="button"
          data-budget-source-filter="${p.key}"
          class="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full border text-[11px] font-semibold transition-all cursor-pointer ${
            active
              ? 'bg-white/20 border-white/40 text-white shadow-sm'
              : 'bg-black/30 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
          }"
        >
          <span>${esc(p.label)}</span>
          <span class="text-[10px] opacity-80 tabular-nums">${p.count}</span>
        </button>
      `;
    }).join('');

    filterBar.querySelectorAll('[data-budget-source-filter]').forEach((btn) => {
      btn.addEventListener('click', () => setBudgetSourceFilter(btn.dataset.budgetSourceFilter));
    });
  }

  const activeFilter = appStore.budgetSourceFilter || 'all';
  const visibleItems = budget.items.filter((item) => {
    if (activeFilter === 'all') return true;
    const src = item.sourceType || 'manual';
    return src === activeFilter;
  });

  if (visibleItems.length === 0) {
    rContainer.innerHTML = `
      <div class="rounded-2xl border border-dashed border-white/15 bg-black/25 p-7 text-center space-y-2.5">
        <p class="text-xs sm:text-sm text-white/65">
          ${activeFilter === 'booki'
            ? 'No Booki bookings synced yet. Open any booking in Booki and enable "Sync to Budget" with a cost.'
            : activeFilter === 'schedule'
              ? 'No Day Schedule stops synced yet. Add a cost to any itinerary stop and enable "Sync to Budget".'
              : 'No expenses yet. Click "+ Add Cost" above to start tracking your budget.'}
        </p>
        ${activeFilter !== 'all' ? `
          <button type="button" id="resetBudgetFilterBtn" class="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/12 hover:bg-white/22 border border-white/15 text-white cursor-pointer">
            Show All Expenses
          </button>
        ` : ''}
      </div>
    `;
    document.getElementById('resetBudgetFilterBtn')?.addEventListener('click', () => setBudgetSourceFilter('all'));
    return;
  }

  const priorityCodes = [homeCur, ...activeTripCurs].filter((c, i, a) => allCurrencies[c] && a.indexOf(c) === i);
  const prioritySet = new Set(priorityCodes);
  const orderedCurrencyList = [
    ...priorityCodes.map((c) => allCurrencies[c]),
    ...Object.values(allCurrencies).filter((c) => !prioritySet.has(c.code))
  ];

  rContainer.innerHTML = visibleItems.map((item) => {
    const catKey = inferBudgetCategory(item);
    const catMeta = getCategoryMeta(catKey);
    const entries = Array.isArray(item.finalEntries) ? item.finalEntries : [];
    const itemCur = item.currency || homeCur;
    const isForeign = itemCur !== homeCur;
    const estVal = Number(item.estimated) || 0;
    const finVal = getItemFinalCost(item, budget);
    const hasFinal = finVal !== null;
    const { estHome, finHome } = getItemHomeTotals(item, budget);
    const isExpanded = appStore.expandedBudgetIds.has(item.id);
    const diffHome = finHome !== null ? finHome - estHome : null;
    const pctUsed = estHome > 0 && finHome !== null ? Math.min(100, Math.round((finHome / estHome) * 100)) : 0;
    const isOver = finHome !== null && estHome > 0 && finHome > estHome;
    const isSynced = item.sourceType === 'booki' || item.sourceType === 'schedule';

    const diffBadge = finHome !== null
      ? Math.abs(diffHome) < 0.01
        ? `<span class="text-[10px] font-semibold text-sky-300">Exact match</span>`
        : diffHome < 0
          ? `<span class="text-[10px] font-semibold text-emerald-300">−${esc(formatMoney(Math.abs(diffHome), homeCur))} saved</span>`
          : `<span class="text-[10px] font-semibold text-rose-300">+${esc(formatMoney(diffHome, homeCur))} over</span>`
      : '';

    const sourceBadgeHtml = isSynced ? `
      <button
        type="button"
        data-jump-source-type="${esc(item.sourceType)}"
        data-jump-source-id="${esc(item.sourceId)}"
        data-jump-source-day="${esc(item.sourceDayId || '')}"
        title="Synced from ${item.sourceType === 'booki' ? 'Booki' : 'Day Schedule'} · Click to jump to source"
        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer shrink-0 ${
          item.isExcluded
            ? 'bg-rose-500/15 border-rose-400/35 text-rose-200 line-through'
            : item.sourceType === 'booki'
              ? 'bg-orange-500/18 hover:bg-orange-500/30 border-orange-400/40 text-orange-200'
              : 'bg-sky-500/18 hover:bg-sky-500/30 border-sky-400/40 text-sky-200'
        }"
      >
        <span>${ICONS.syncLink}</span>
        <span>${esc(item.sourceBadge || (item.sourceType === 'booki' ? 'Booki' : 'Schedule'))}</span>
      </button>
    ` : '';

    const currencySelectOptions = orderedCurrencyList
      .map((c) => `<option value="${esc(c.code)}" class="bg-slate-900" ${c.code === itemCur ? 'selected' : ''}>${esc(c.code)} (${esc(c.symbol.trim())})</option>`)
      .join('');

    const splitChipsHtml = splitPool.length > 0 ? `
      <div class="flex flex-wrap items-center gap-1.5" data-split-chip-group="${esc(item.id)}">
        <span class="text-[10px] font-semibold uppercase tracking-wider text-white/45 mr-0.5">Split:</span>
        <button
          type="button"
          data-split-chip=""
          class="split-chip is-selected px-2.5 py-0.5 rounded-full border text-[10px] font-semibold bg-white/18 border-white/45 text-white cursor-pointer transition-all"
        >Split All</button>
        ${splitPool.map((t) => {
          const tc = TRAVELER_COLORS[t.color] || TRAVELER_COLORS.sky;
          return `
            <button
              type="button"
              data-split-chip="${esc(t.id)}"
              class="split-chip inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-semibold bg-black/35 border-white/12 text-white/70 hover:text-white hover:bg-white/12 cursor-pointer transition-all"
            >
              <span class="w-1.5 h-1.5 rounded-full ${tc.dot}"></span>
              <span>${esc(t.name)}</span>
            </button>
          `;
        }).join('')}
      </div>
    ` : '';

    const forTravelerOptionsHtml = travelers.length > 0
      ? `<option value="" class="bg-slate-900">For: Any / All</option>` +
        travelers.map((t) => `<option value="${esc(t.id)}" class="bg-slate-900">For: ${esc(t.name)}</option>`).join('')
      : '';

    const paidByOptionsHtml = splitPool.length > 1
      ? `<option value="" class="bg-slate-900">Paid by: Any</option>` +
        splitPool.map((t) => `<option value="${esc(t.id)}" class="bg-slate-900">Paid: ${esc(t.name)}</option>`).join('')
      : '';

    return `
      <div
        data-budget-row-id="${esc(item.id)}"
        class="group rounded-2xl border ${item.isExcluded ? 'border-rose-400/20 bg-black/25 opacity-60' : isExpanded ? 'border-sky-400/40 bg-white/[0.06] shadow-lg shadow-sky-950/30' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.055] hover:border-white/20'} p-3 sm:p-3.5 transition-all duration-300 space-y-2.5"
      >
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div class="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <span title="${esc(catMeta.label)}" class="cat-icon-badge ${esc(catMeta.anim || '')} w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-md ${catMeta.style}">
              ${ICONS[catMeta.icon] || ICONS.wallet}
            </span>
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-sm font-semibold text-white/95 break-words ${item.isExcluded ? 'line-through text-white/50' : ''}">${esc(item.label)}</span>
                ${sourceBadgeHtml}
                ${isForeign ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 border border-indigo-400/35 text-indigo-200 tabular-nums">${esc(itemCur)}</span>` : ''}
                ${item.isExcluded ? `<span class="text-[10px] font-semibold text-rose-300">Excluded from total</span>` : ''}
              </div>
              <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-white/50">
                <span>${esc(catMeta.label)}</span>
                ${item.note ? `<span>·</span><span class="truncate max-w-md">${esc(item.note)}</span>` : ''}
              </div>
            </div>
          </div>

          <div class="flex flex-wrap sm:flex-nowrap items-center justify-between md:justify-end gap-2 shrink-0">
            <div class="grid grid-cols-2 sm:flex sm:items-center gap-2 flex-1 sm:flex-none">
              <div>
                <span class="block text-[9px] font-bold uppercase tracking-wider text-white/45 mb-0.5">Estimated (${esc(itemCur)})</span>
                <div class="relative">
                  <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-white/45">${esc(getCurrencySymbol(itemCur, budget))}</span>
                  <input
                    type="number"
                    inputmode="decimal"
                    min="0"
                    step="any"
                    value="${estVal}"
                    data-budget-est="${esc(item.id)}"
                    aria-label="Estimated cost for ${esc(item.label)}"
                    class="w-full sm:w-[92px] rounded-xl border border-white/12 bg-black/45 pl-7 pr-2 py-1.5 text-xs font-semibold text-right text-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 tabular-nums"
                  />
                </div>
                ${isForeign ? `<div class="text-[9px] text-white/45 text-right tabular-nums mt-0.5">≈ ${esc(formatMoney(estHome, homeCur))}</div>` : ''}
              </div>

              <div>
                <span class="block text-[9px] font-bold uppercase tracking-wider text-sky-300/80 mb-0.5">Final (${esc(itemCur)})</span>
                ${entries.length > 0 ? `
                  <button
                    type="button"
                    data-toggle-breakdown="${esc(item.id)}"
                    title="Click to view or split itemized final costs"
                    class="w-full sm:w-[96px] rounded-xl border border-sky-400/45 bg-gradient-to-r from-sky-500/20 to-indigo-500/20 hover:from-sky-500/35 hover:to-indigo-500/35 px-2.5 py-1.5 text-xs font-bold text-right text-sky-100 tabular-nums transition-all cursor-pointer shadow-sm"
                  >${esc(formatMoney(finVal, itemCur, { compact: true }))}</button>
                ` : `
                  <div class="relative">
                    <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-sky-300/65">${esc(getCurrencySymbol(itemCur, budget))}</span>
                    <input
                      type="number"
                      inputmode="decimal"
                      min="0"
                      step="any"
                      placeholder="—"
                      value="${hasFinal ? finVal : ''}"
                      data-budget-final="${esc(item.id)}"
                      aria-label="Final cost for ${esc(item.label)}"
                      class="w-full sm:w-[96px] rounded-xl border border-sky-400/25 bg-sky-500/10 pl-7 pr-2 py-1.5 text-xs font-semibold text-right text-sky-100 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-sky-400/50 tabular-nums"
                    />
                  </div>
                `}
                ${isForeign && finHome !== null ? `<div class="text-[9px] text-sky-300/75 text-right tabular-nums mt-0.5">≈ ${esc(formatMoney(finHome, homeCur))}</div>` : ''}
              </div>
            </div>

            <div class="flex items-center gap-0.5 shrink-0 sm:ml-1">
              <button type="button" data-edit-budget="${esc(item.id)}" title="Edit expense, currency & split" class="p-1.5 rounded-xl text-white/55 hover:text-sky-300 hover:bg-sky-400/15 cursor-pointer transition-colors">${ICONS.edit}</button>
              ${!isSynced ? `<button type="button" data-del-budget="${esc(item.id)}" title="Remove cost" class="p-1.5 rounded-xl text-white/45 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer transition-colors">${ICONS.trash}</button>` : ''}
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 md:pl-13">
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-toggle-breakdown="${esc(item.id)}"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all duration-200 cursor-pointer ${
                entries.length > 0
                  ? 'bg-sky-400/18 hover:bg-sky-400/28 border border-sky-400/35 text-sky-200'
                  : 'bg-white/[0.06] hover:bg-white/15 border border-white/10 text-white/65 hover:text-white'
              }"
            >
              <span class="text-sky-300">${ICONS.receipt}</span>
              <span>${entries.length > 0 ? `${entries.length} Final Detail${entries.length === 1 ? '' : 's'} · Split` : '+ Final Details & Split'}</span>
              <span class="transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}">${ICONS.chevronDown}</span>
            </button>
          </div>
          <div data-diff-badge="${esc(item.id)}" class="shrink-0">${diffBadge}</div>
        </div>

        ${isExpanded ? `
          <div class="mt-2 rounded-2xl bg-black/45 border border-sky-400/25 p-3 sm:p-3.5 space-y-3 animate-slideDown">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[10px] font-bold uppercase tracking-wider text-sky-300">Final Detail Breakdown &amp; Splits</span>
              <span class="text-xs font-bold text-white tabular-nums">
                ${finHome !== null ? esc(formatMoney(finHome, homeCur)) : esc(formatMoney(0, homeCur))}
                <span class="text-white/45 font-normal">/ ${esc(formatMoney(estHome, homeCur))} est.</span>
              </span>
            </div>

            ${estHome > 0 && finHome !== null ? `
              <div class="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div class="h-full rounded-full transition-all duration-500 ${isOver ? 'bg-gradient-to-r from-orange-400 to-rose-500' : 'bg-gradient-to-r from-emerald-400 to-sky-400'}" style="width: ${pctUsed}%;"></div>
              </div>
            ` : ''}

            <div class="space-y-1.5">
              ${entries.length === 0 ? `
                <p class="text-[11px] text-white/50 leading-relaxed">
                  Choose <strong class="text-white/80">Split All</strong> or an <strong class="text-white/80">Individual Adult</strong>, and optionally tag any traveler (e.g. <strong class="text-white/80">Split All · For: Mylah · Mylah's Toy · $30</strong>).
                </p>
              ` : entries.map((entry, idx) => {
                  const eCur = entry.currency || itemCur;
                  const eHome = convertToHomeCurrency(entry.amount, eCur, budget);
                  const assignees = (entry.assigneeIds || []).map((id) => travelerById.get(id)).filter(Boolean);
                  const forTrv = entry.forTravelerId ? travelerById.get(entry.forTravelerId) : null;
                  const payer = entry.paidById ? travelerById.get(entry.paidById) : null;

                  return `
                    <div class="group/sub flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-xl bg-white/[0.045] hover:bg-white/[0.08] border border-white/10 px-3 py-2 animate-rowEnter" style="animation-delay: ${idx * 30}ms;">
                      <div class="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
                        <span class="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-orange-400 to-sky-400 shrink-0"></span>
                        <span class="text-xs font-medium text-white/95 break-words">${esc(entry.detail)}</span>
                        ${assignees.length > 0
                          ? assignees.map((t) => {
                              const tc = TRAVELER_COLORS[t.color] || TRAVELER_COLORS.sky;
                              return `<span class="px-2 py-0.5 rounded-full border text-[10px] font-semibold ${tc.chip}">${esc(t.name)}</span>`;
                            }).join('')
                          : `<span class="px-2 py-0.5 rounded-full bg-white/8 border border-white/12 text-[10px] font-medium text-white/65">Split All</span>`
                        }
                        ${forTrv ? `
                          <span class="px-2 py-0.5 rounded-full border text-[10px] font-semibold ${(TRAVELER_COLORS[forTrv.color] || TRAVELER_COLORS.rose).chip}">
                            For: ${esc(forTrv.name)}
                          </span>
                        ` : ''}
                        ${payer ? `<span class="text-[10px] text-emerald-300/85">Paid by ${esc(payer.name)}</span>` : ''}
                      </div>
                      <div class="flex items-center gap-2 shrink-0 ml-auto">
                        <div class="text-right tabular-nums">
                          <span class="text-xs font-bold text-sky-200">${esc(formatMoney(entry.amount, eCur))}</span>
                          ${eCur !== homeCur ? `<span class="block text-[9px] text-white/45">≈ ${esc(formatMoney(eHome, homeCur))}</span>` : ''}
                        </div>
                        <button type="button" data-del-entry-item="${esc(item.id)}" data-del-entry-id="${esc(entry.id)}" title="Remove detail" class="p-1 rounded-lg text-white/40 hover:text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer">${ICONS.close}</button>
                      </div>
                    </div>
                  `;
                }).join('')}
            </div>

            <form data-add-entry-form="${esc(item.id)}" class="space-y-2.5 pt-1 border-t border-white/8">
              ${splitChipsHtml}
              <div class="flex flex-wrap items-center gap-1.5">
                <input type="hidden" name="assigneeId" value="" />
                <input
                  type="text"
                  name="detail"
                  placeholder="Detail (e.g. Mylah's Toy, Ramen)"
                  class="w-full sm:flex-1 sm:min-w-[140px] rounded-xl border border-white/15 bg-black/55 px-3 py-1.5 text-xs text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40"
                />
                ${forTravelerOptionsHtml ? `
                  <select name="forTravelerId" aria-label="For traveler" class="flex-1 sm:flex-none rounded-xl border border-rose-400/25 bg-black/55 px-2.5 py-1.5 text-[11px] font-semibold text-white/90 focus:outline-none cursor-pointer">
                    ${forTravelerOptionsHtml}
                  </select>
                ` : ''}
                <div class="relative w-28 sm:w-24 shrink-0">
                  <span data-entry-cur-sym class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-sky-300/70">${esc(getCurrencySymbol(itemCur, budget))}</span>
                  <input
                    type="number"
                    inputmode="decimal"
                    name="amount"
                    min="0"
                    step="any"
                    placeholder="0.00"
                    class="w-full rounded-xl border border-sky-400/25 bg-sky-500/10 pl-7 pr-2 py-1.5 text-xs font-semibold text-right text-sky-100 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-sky-400/50 tabular-nums"
                  />
                </div>
                <select name="currency" aria-label="Entry currency" class="rounded-xl border border-white/15 bg-black/55 px-2 py-1.5 text-[11px] font-semibold text-white/85 focus:outline-none cursor-pointer">
                  ${currencySelectOptions}
                </select>
                ${paidByOptionsHtml ? `
                  <select name="paidById" aria-label="Who paid" class="rounded-xl border border-white/15 bg-black/55 px-2 py-1.5 text-[11px] font-medium text-white/80 focus:outline-none cursor-pointer">
                    ${paidByOptionsHtml}
                  </select>
                ` : ''}
                <button
                  type="submit"
                  class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-500/90 to-sky-500/90 hover:from-orange-400 hover:to-sky-400 text-white text-xs font-semibold shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                >+ Add</button>
              </div>
            </form>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  // Bind Expense Row Listeners
  rContainer.querySelectorAll('[data-jump-source-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const sType = btn.dataset.jumpSourceType;
      const sId = btn.dataset.jumpSourceId;
      const sDay = btn.dataset.jumpSourceDay;
      if (sType === 'booki') plannerHooks.scrollToReservationCard(sId);
      if (sType === 'schedule') plannerHooks.scrollToTimelineEvent(sDay, sId);
    });
  });

  rContainer.querySelectorAll('[data-budget-est]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const row = budget.items.find((i) => i.id === inp.dataset.budgetEst);
      if (!row) return;
      row.estimated = Math.max(0, Number(inp.value) || 0);
      syncBudgetRowBackToSource(row);
      updateRowDiffBadge(row);
      updateBudgetTotals();
      scheduleCloudSave();
    });
  });

  rContainer.querySelectorAll('[data-budget-final]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const row = budget.items.find((i) => i.id === inp.dataset.budgetFinal);
      if (!row) return;
      row.final = inp.value === '' ? null : Math.max(0, Number(inp.value) || 0);
      syncBudgetRowBackToSource(row);
      updateRowDiffBadge(row);
      updateBudgetTotals(true);
      scheduleCloudSave();
    });
  });

  rContainer.querySelectorAll('[data-toggle-breakdown]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleBreakdown;
      if (appStore.expandedBudgetIds.has(id)) appStore.expandedBudgetIds.delete(id);
      else appStore.expandedBudgetIds.add(id);
      renderBudget();
    });
  });

  rContainer.querySelectorAll('[data-add-entry-form]').forEach((form) => {
    const hiddenAssignee = form.querySelector('input[name="assigneeId"]');
    const curSel = form.querySelector('select[name="currency"]');
    const symEl = form.querySelector('[data-entry-cur-sym]');

    form.querySelectorAll('[data-split-chip]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const pickedId = chip.dataset.splitChip || '';
        if (hiddenAssignee) hiddenAssignee.value = pickedId;
        form.querySelectorAll('[data-split-chip]').forEach((c) => {
          const isSel = (c.dataset.splitChip || '') === pickedId;
          c.classList.toggle('is-selected', isSel);
          c.classList.toggle('bg-white/18', isSel);
          c.classList.toggle('border-white/45', isSel);
          c.classList.toggle('text-white', isSel);
          c.classList.toggle('bg-black/35', !isSel);
          c.classList.toggle('border-white/12', !isSel);
          c.classList.toggle('text-white/70', !isSel);
        });
      });
    });

    curSel?.addEventListener('change', () => {
      if (symEl) symEl.textContent = getCurrencySymbol(curSel.value, budget);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const row = budget.items.find((i) => i.id === form.dataset.addEntryForm);
      if (!row) return;
      const detailInp = form.querySelector('input[name="detail"]');
      const amountInp = form.querySelector('input[name="amount"]');
      const forSel = form.querySelector('select[name="forTravelerId"]');
      const paidSel = form.querySelector('select[name="paidById"]');

      let rawDetail = detailInp.value.trim();
      const amountRaw = amountInp.value.trim();
      if (amountRaw === '') {
        return showToast('Enter a cost amount to add', 'error');
      }

      const pickedAssigneeId = hiddenAssignee?.value || '';
      let forTravelerId = forSel?.value || '';

      if (!forTravelerId && rawDetail) {
        const low = rawDetail.toLowerCase();
        const matchedAny = travelers.find((t) => {
          const n = t.name.toLowerCase();
          return n.length >= 2 && (low === n || low.startsWith(`${n} `) || low.startsWith(`${n}'`) || low.startsWith(`${n}-`) || low.startsWith(`${n}:`));
        });
        if (matchedAny) {
          forTravelerId = matchedAny.id;
        }
      }

      if (!rawDetail) {
        const forTrv = travelers.find((t) => t.id === forTravelerId);
        const splitTrv = splitPool.find((t) => t.id === pickedAssigneeId);
        rawDetail = forTrv
          ? `For ${forTrv.name}`
          : splitTrv
            ? `${splitTrv.name}'s share`
            : 'Receipt item';
      }

      const amount = Math.max(0, Number(amountRaw) || 0);
      const entryCur = curSel?.value || row.currency || homeCur;
      const paidById = paidSel?.value || '';

      if (!Array.isArray(row.finalEntries)) row.finalEntries = [];
      if (row.finalEntries.length === 0 && row.final !== null && row.final !== '' && Number(row.final) > 0) {
        row.finalEntries.push({
          id: uid('fe'),
          detail: 'Previous Final Entry',
          amount: Number(row.final),
          currency: row.currency || homeCur,
          assigneeIds: [],
          forTravelerId: '',
          paidById: ''
        });
      }

      row.finalEntries.push({
        id: uid('fe'),
        detail: rawDetail,
        amount,
        currency: entryCur,
        assigneeIds: pickedAssigneeId ? [pickedAssigneeId] : [],
        forTravelerId,
        paidById
      });
      row.final = getItemFinalCost(row, budget);
      syncBudgetRowBackToSource(row);
      appStore.expandedBudgetIds.add(row.id);
      renderBudget();
      updateBudgetTotals(true);
      scheduleCloudSave();
      showToast(`Added "${rawDetail}" (${formatMoney(amount, entryCur)})`);
    });
  });

  rContainer.querySelectorAll('[data-del-entry-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = budget.items.find((i) => i.id === btn.dataset.delEntryItem);
      if (!row || !Array.isArray(row.finalEntries)) return;
      row.finalEntries = row.finalEntries.filter((e) => e.id !== btn.dataset.delEntryId);
      row.final = row.finalEntries.length > 0 ? getItemFinalCost(row, budget) : null;
      syncBudgetRowBackToSource(row);
      renderBudget();
      updateBudgetTotals(true);
      scheduleCloudSave();
      showToast('Final detail removed');
    });
  });

  rContainer.querySelectorAll('[data-edit-budget]').forEach((btn) => {
    btn.addEventListener('click', () => openBudgetModal(btn.dataset.editBudget));
  });

  rContainer.querySelectorAll('[data-del-budget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = budget.items.find((i) => i.id === btn.dataset.delBudget);
      if (!item) return;
      openConfirmDeleteModal({
        title: 'Delete Budget Expense',
        itemName: `${item.label} (${formatMoney(item.estimated, item.currency || homeCur)} est.)`,
        detail: 'Do you want to remove this expense from your budget estimator?',
        onConfirm: () => {
          budget.items = budget.items.filter((i) => i.id !== item.id);
          appStore.expandedBudgetIds.delete(item.id);
          renderBudget();
          scheduleCloudSave();
          showToast('Budget item removed');
        }
      });
    });
  });
}

function syncBudgetRowBackToSource(row) {
  if (!row || !row.sourceId) return;
  const state = appStore.state;

  if (row.sourceType === 'booki') {
    const res = (state.reservations || []).find((r) => r.id === row.sourceId);
    if (res) {
      res.estimatedCost = row.estimated;
      res.finalCost = row.final;
      res.costCurrency = row.currency;
      res.type = row.category;
      plannerHooks.renderReservations();
    }
  } else if (row.sourceType === 'schedule') {
    for (const day of (state.days || [])) {
      const ev = (day.events || []).find((e) => e.id === row.sourceId);
      if (ev) {
        ev.estimatedCost = row.estimated;
        ev.finalCost = row.final;
        ev.costCurrency = row.currency;
        ev.category = row.category;
        plannerHooks.renderItinerary();
        break;
      }
    }
  }
}

/**
 * TAB 2: TRAVELERS (Address + Editable Est. Share for Adults ONLY; Excluded for Kids & Infants)
 */
function renderTravelersTab(analytics) {
  const budget = appStore.state.budget;
  const homeCur = analytics.homeCur || 'USD';
  const curSym = getCurrencySymbol(homeCur, budget);
  const summaryEl = document.getElementById('travelersSummaryPills');
  const container = document.getElementById('travelersContainer');
  if (!container) return;

  const counts = getTravelerCounts(budget);

  if (summaryEl) {
    summaryEl.innerHTML = `
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-xs font-semibold text-sky-200 tabular-nums">${counts.adults} Adult${counts.adults === 1 ? '' : 's'}</span>
        <span class="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-xs font-semibold text-amber-200 tabular-nums">${counts.kids} Kid${counts.kids === 1 ? '' : 's'}</span>
        <span class="px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-xs font-semibold text-rose-200 tabular-nums">${counts.infants} Infant${counts.infants === 1 ? '' : 's'}</span>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" data-quick-add-trv="adult" class="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-white/10 hover:bg-sky-500/25 border border-white/15 text-white transition-all cursor-pointer">+ Adult</button>
        <button type="button" data-quick-add-trv="kid" class="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-white/10 hover:bg-amber-500/25 border border-white/15 text-white transition-all cursor-pointer">+ Kid</button>
        <button type="button" data-quick-add-trv="infant" class="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-white/10 hover:bg-rose-500/25 border border-white/15 text-white transition-all cursor-pointer">+ Infant</button>
      </div>
    `;

    summaryEl.querySelectorAll('[data-quick-add-trv]').forEach((btn) => {
      btn.addEventListener('click', () => openTravelerModal(null, btn.dataset.quickAddTrv));
    });
  }

  const travelers = Array.isArray(budget.travelers) ? budget.travelers : [];
  if (travelers.length === 0) {
    container.innerHTML = `
      <div class="col-span-full rounded-2xl border border-dashed border-white/15 bg-black/25 p-7 text-center space-y-2.5">
        <p class="text-xs sm:text-sm text-white/65">Add each traveler's name, address, age group, dietary notes, and estimated share.</p>
        <button type="button" id="emptyAddTravelerBtn" class="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-orange-500 to-sky-500 text-white cursor-pointer">+ Add First Traveler</button>
      </div>
    `;
    document.getElementById('emptyAddTravelerBtn')?.addEventListener('click', () => openTravelerModal(null, 'adult'));
    return;
  }

  container.innerHTML = travelers.map((trv, idx) => {
    const colorMeta = TRAVELER_COLORS[trv.color] || TRAVELER_COLORS.sky;
    const grpMeta = TRAVELER_GROUPS[trv.group] || TRAVELER_GROUPS.adult;
    const isAdult = trv.group === 'adult';
    const initials = (trv.name || 'T').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    const addrMapUrl = trv.address ? getStopMapUrl(trv.address) : '';
    const hasCustomShare = isAdult && trv.estShare !== null && trv.estShare !== '' && trv.estShare !== undefined && Number.isFinite(Number(trv.estShare));

    return `
      <article class="traveler-card group/trv rounded-2xl border border-white/12 bg-white/[0.035] hover:bg-white/[0.065] hover:border-white/25 p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all duration-300 animate-fadeUp" style="animation-delay: ${idx * 45}ms;">
        <div class="space-y-3">
          <div class="flex items-start justify-between gap-2.5">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-2xl bg-gradient-to-br ${colorMeta.avatar} flex items-center justify-center text-sm font-extrabold text-slate-950 shadow-lg shrink-0">
                ${esc(initials)}
              </div>
              <div class="min-w-0">
                <h4 class="text-sm sm:text-base font-bold text-white truncate">${esc(trv.name)}</h4>
                <div class="flex flex-wrap items-center gap-1.5 mt-0.5">
                  <span class="px-2 py-0.2 rounded-full border text-[10px] font-bold ${grpMeta.badge}">${esc(grpMeta.label)} · ${esc(grpMeta.sub)}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-0.5 shrink-0 opacity-100 sm:opacity-0 sm:group-hover/trv:opacity-100 transition-opacity">
              <button type="button" data-edit-trv="${esc(trv.id)}" title="Edit Traveler" class="p-1.5 rounded-lg text-white/55 hover:text-sky-300 hover:bg-sky-400/15 cursor-pointer">${ICONS.edit}</button>
              <button type="button" data-del-trv="${esc(trv.id)}" title="Remove Traveler" class="p-1.5 rounded-lg text-white/45 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer">${ICONS.trash}</button>
            </div>
          </div>

          <div class="space-y-1.5 text-[11px]">
            ${trv.address ? `
              <div class="flex items-start gap-2 rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-white/85">
                <span class="text-sky-300 shrink-0 mt-0.5">${ICONS.pin}</span>
                ${addrMapUrl ? `
                  <a href="${esc(addrMapUrl)}" target="_blank" rel="noopener noreferrer" class="break-words hover:text-sky-300 transition-colors underline decoration-white/20 hover:decoration-sky-300">
                    ${esc(getStopLocationLabel(trv.address))}
                  </a>
                ` : `<span class="break-words">${esc(trv.address)}</span>`}
              </div>
            ` : ''}
            ${trv.dietary ? `
              <div class="flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-400/25 px-2.5 py-1.5 text-amber-100">
                <span class="font-bold text-amber-300 shrink-0">Dietary:</span>
                <span class="break-words">${esc(trv.dietary)}</span>
              </div>
            ` : ''}
            ${trv.gearNeeds ? `
              <div class="flex items-start gap-2 rounded-xl bg-sky-500/10 border border-sky-400/25 px-2.5 py-1.5 text-sky-100">
                <span class="font-bold text-sky-300 shrink-0">Needs:</span>
                <span class="break-words">${esc(trv.gearNeeds)}</span>
              </div>
            ` : ''}
            ${trv.loyalty ? `
              <div class="flex items-start gap-2 rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-white/80">
                <span class="font-bold text-white/55 shrink-0">Travel Info:</span>
                <span class="break-words">${esc(trv.loyalty)}</span>
              </div>
            ` : ''}
            ${trv.notes ? `
              <p class="text-white/60 leading-relaxed px-1 break-words">${esc(trv.notes)}</p>
            ` : ''}
            ${!trv.address && !trv.dietary && !trv.gearNeeds && !trv.loyalty && !trv.notes ? `
              <button type="button" data-edit-trv="${esc(trv.id)}" class="w-full text-left rounded-xl border border-dashed border-white/12 bg-black/20 hover:bg-white/[0.05] px-3 py-2 text-[11px] text-white/45 hover:text-white/75 transition-colors cursor-pointer">
                + Add address, dietary, seat, car seat, or travel notes
              </button>
            ` : ''}
          </div>
        </div>

        <div class="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            data-toggle-trv-doc="${esc(trv.id)}"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold transition-all cursor-pointer ${
              trv.docReady
                ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                : 'bg-black/30 border-white/15 text-white/55 hover:text-white'
            }"
          >
            <span>${ICONS.shieldCheck}</span>
            <span>${trv.docReady ? 'ID / Passport Ready' : 'Mark ID Ready'}</span>
          </button>

          ${isAdult ? `
            <div class="flex items-center gap-1.5">
              <span class="text-[9px] font-bold uppercase tracking-wider text-white/50">Est. Share</span>
              <div class="relative w-[92px]">
                <span class="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-sky-300/75">${esc(curSym)}</span>
                <input
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="any"
                  placeholder="0.00"
                  value="${hasCustomShare ? Number(trv.estShare) : ''}"
                  data-trv-est-share="${esc(trv.id)}"
                  aria-label="Estimated share for ${esc(trv.name)}"
                  class="w-full rounded-xl border border-sky-400/25 bg-black/45 pl-6 pr-2 py-1 text-xs font-bold text-right text-sky-100 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-sky-400/45 tabular-nums"
                />
              </div>
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }).join('');

  container.querySelectorAll('[data-edit-trv]').forEach((btn) => {
    btn.addEventListener('click', () => openTravelerModal(btn.dataset.editTrv));
  });

  container.querySelectorAll('[data-trv-est-share]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const trv = travelers.find((t) => t.id === inp.dataset.trvEstShare);
      if (!trv || trv.group !== 'adult') return;
      const raw = inp.value.trim();
      trv.estShare = raw === '' ? null : Math.max(0, Number(raw) || 0);
      renderSplitAndFxTab(getBudgetAnalytics(appStore.state));
      scheduleCloudSave();
    });
  });

  container.querySelectorAll('[data-toggle-trv-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const trv = travelers.find((t) => t.id === btn.dataset.toggleTrvDoc);
      if (!trv) return;
      trv.docReady = !trv.docReady;
      renderBudget();
      scheduleCloudSave();
    });
  });

  container.querySelectorAll('[data-del-trv]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const trv = travelers.find((t) => t.id === btn.dataset.delTrv);
      if (!trv) return;
      if (travelers.length <= 1) {
        return showToast('Keep at least 1 traveler in the trip', 'error');
      }
      openConfirmDeleteModal({
        title: 'Remove Traveler',
        itemName: trv.name,
        detail: 'Any costs assigned exclusively to this traveler will automatically fall back to shared.',
        onConfirm: () => {
          budget.travelers = travelers.filter((t) => t.id !== trv.id);
          syncTravelerCountsOnBudget(budget);
          renderBudget();
          scheduleCloudSave();
          showToast(`Removed ${trv.name}`);
        }
      });
    });
  });
}

/**
 * TAB 3: SPLIT & FX (All Travelers Spend Breakdown [Adults + Kids/Infants Direct] + Multi-Country FX Calculator)
 */
let quickCalcState = {
  amount: 100,
  fromCur: '',
  toCur: '',
  taxPct: 0,
  tipPct: 0
};

function renderSplitAndFxTab(analytics) {
  const splitEl = document.getElementById('budgetSplitContainer');
  const fxEl = document.getElementById('budgetFxConverterContainer');
  const budget = appStore.state.budget;
  const allCurrencies = getAllCurrencies(budget);
  const { homeCur, tripCur, tripCurrencies, allTravelerBreakdowns, settlements, trackedPaidTotal } = analytics;

  if (splitEl) {
    const maxDisplay = Math.max(1, ...allTravelerBreakdowns.map((s) => s.displayAmount));

    const cardsHtml = allTravelerBreakdowns.map((s) => {
      const tc = TRAVELER_COLORS[s.traveler.color] || TRAVELER_COLORS.sky;
      const grpMeta = TRAVELER_GROUPS[s.traveler.group] || TRAVELER_GROUPS.adult;
      const barPct = s.displayAmount > 0 ? Math.max(4, Math.round((s.displayAmount / maxDisplay) * 100)) : 0;
      const convText = formatMultiTripConversions(s.displayAmount, tripCurrencies, budget, { compact: true, maxShown: 2 });

      if (s.isAdult) {
        const isCustom = s.customEstShare !== null;
        return `
          <div class="rounded-2xl bg-black/35 border border-white/10 p-3.5 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                <span class="w-2.5 h-2.5 rounded-full ${tc.dot} shrink-0"></span>
                <span class="text-sm font-bold text-white truncate">${esc(s.traveler.name)}</span>
                <span class="px-1.5 py-0.2 rounded-full border text-[9px] font-bold uppercase ${grpMeta.badge}">${esc(grpMeta.label)}</span>
                ${isCustom ? `<span class="px-1.5 py-0.2 rounded-full bg-sky-500/18 border border-sky-400/35 text-[9px] font-bold text-sky-200">Custom</span>` : ''}
              </div>
              <div class="text-right tabular-nums shrink-0">
                <span class="text-sm font-bold text-white">${esc(formatMoney(s.displayAmount, homeCur))}</span>
                ${convText && s.displayAmount > 0 ? `<span class="block text-[10px] text-sky-300/80">${esc(convText)}</span>` : ''}
              </div>
            </div>
            <div class="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-r ${tc.avatar} transition-all duration-500" style="width: ${barPct}%;"></div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/55 tabular-nums">
              <span>Direct: <strong class="text-white/80">${esc(formatMoney(s.directShare, homeCur))}</strong> · Shared: <strong class="text-white/80">${esc(formatMoney(s.sharedPortion, homeCur))}</strong>${s.forTotalHome > 0 ? ` · For ${esc(s.traveler.name)}: <strong class="text-orange-200">${esc(formatMoney(s.forTotalHome, homeCur))}</strong>` : ''}</span>
              ${s.totalPaid > 0 ? `<span class="text-emerald-300 font-semibold">Paid: ${esc(formatMoney(s.totalPaid, homeCur))}</span>` : ''}
            </div>
          </div>
        `;
      }

      return `
        <div class="rounded-2xl bg-black/25 border border-dashed border-white/14 p-3.5 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full ${tc.dot} shrink-0"></span>
              <span class="text-sm font-bold text-white truncate">${esc(s.traveler.name)}</span>
              <span class="px-1.5 py-0.2 rounded-full border text-[9px] font-bold uppercase ${grpMeta.badge}">${esc(grpMeta.label)}</span>
              <span class="px-1.5 py-0.2 rounded-full bg-white/8 border border-white/12 text-[9px] font-semibold text-white/65">Direct Only</span>
            </div>
            <div class="text-right tabular-nums shrink-0">
              <span class="text-sm font-bold ${s.displayAmount > 0 ? 'text-orange-200' : 'text-white/50'}">${esc(formatMoney(s.displayAmount, homeCur))}</span>
              ${convText && s.displayAmount > 0 ? `<span class="block text-[10px] text-sky-300/80">${esc(convText)}</span>` : ''}
            </div>
          </div>
          <div class="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div class="h-full rounded-full bg-gradient-to-r ${tc.avatar} transition-all duration-500" style="width: ${barPct}%;"></div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/55 tabular-nums">
            <span>
              ${s.forCount > 0
                ? `Direct: <strong class="text-white/85">${esc(formatMoney(s.forTotalHome, homeCur))}</strong> (${s.forCount} item${s.forCount === 1 ? '' : 's'}) · Paid by Adults`
                : `No direct items yet — tag "For: ${esc(s.traveler.name)}" in Final Details`}
            </span>
            <span class="text-white/40">Excluded from Est. Share</span>
          </div>
        </div>
      `;
    }).join('');

    const settleHtml = settlements.length > 0
      ? `
        <div class="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-3.5 space-y-2">
          <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Suggested Settle Up (Adults)</div>
          <div class="space-y-1.5">
            ${settlements.map((st) => `
              <div class="flex items-center justify-between gap-2 text-xs text-white">
                <span><strong>${esc(st.from.name)}</strong> pays <strong>${esc(st.to.name)}</strong></span>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 font-bold text-emerald-200 tabular-nums">${esc(formatMoney(st.amount, homeCur))}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `
      : `
        <div class="rounded-2xl bg-black/25 border border-dashed border-white/12 px-3.5 py-3 text-[11px] text-white/50">
          ${trackedPaidTotal > 0
            ? 'Everyone is settled up!'
            : 'Tip: Pick a "Paid by" adult on Final Detail items to unlock automatic Settle Up calculations.'}
        </div>
      `;

    splitEl.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h4 class="text-sm font-bold text-white">Spend Breakdown</h4>
            <p class="text-[11px] text-white/55">Shows Adult shares plus Direct items tagged for Kids &amp; Infants.</p>
          </div>
        </div>
        <div class="space-y-2.5">${cardsHtml}</div>
        ${settleHtml}
      </div>
    `;
  }

  if (fxEl) {
    const defaultFrom = (quickCalcState.fromCur && allCurrencies[quickCalcState.fromCur])
      ? quickCalcState.fromCur
      : (tripCur || homeCur);
    const defaultTo = (quickCalcState.toCur && allCurrencies[quickCalcState.toCur])
      ? quickCalcState.toCur
      : (defaultFrom === homeCur ? (tripCur || 'EUR') : homeCur);
    quickCalcState.fromCur = defaultFrom;
    quickCalcState.toCur = defaultTo;

    const fxData = getEffectiveExchangeRate(defaultFrom, defaultTo, budget);
    const baseAmt = Math.max(0, Number(quickCalcState.amount) || 0);
    const taxAmt = baseAmt * ((Number(quickCalcState.taxPct) || 0) / 100);
    const tipAmt = baseAmt * ((Number(quickCalcState.tipPct) || 0) / 100);
    const withTaxTip = baseAmt + taxAmt + tipAmt;
    const feeMult = (defaultFrom !== defaultTo && budget.foreignFeePct > 0) ? (1 + budget.foreignFeePct / 100) : 1;
    const converted = withTaxTip * fxData.rate * feeMult;

    const quickPairChipsHtml = tripCurrencies.length > 0
      ? `
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[10px] font-bold uppercase tracking-wider text-white/45 mr-0.5">Trip FX:</span>
          ${tripCurrencies.map((code) => {
            const active = defaultFrom === code && defaultTo === homeCur;
            return `
              <button
                type="button"
                data-fx-quick-pair="${esc(code)}"
                class="px-2.5 py-0.5 rounded-full border text-[10px] font-semibold cursor-pointer transition-all ${
                  active
                    ? 'bg-sky-500/28 border-sky-300/60 text-white shadow-sm'
                    : 'bg-black/35 border-white/12 text-white/70 hover:text-white hover:bg-white/12'
                }"
              >${esc(code)} → ${esc(homeCur)}</button>
            `;
          }).join('')}
        </div>
      `
      : '';

    fxEl.innerHTML = `
      <div class="rounded-2xl bg-gradient-to-br from-white/[0.05] to-sky-500/[0.06] border border-white/15 p-3.5 sm:p-4 space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-sky-200">${ICONS.calculator}</span>
            <div>
              <h4 class="text-sm font-bold text-white">Out-of-State &amp; Live FX Calculator</h4>
              <p class="text-[10px] text-white/55">Quick check for foreign prices, sales tax, tips &amp; card fees</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" id="fxRefreshRatesBtn" title="Refresh live exchange rates" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-white cursor-pointer">
              ${ICONS.refresh}
              <span>Live Rates</span>
            </button>
            <button type="button" id="fxOpenSettingsBtn" class="px-2.5 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-[11px] font-semibold text-sky-100 cursor-pointer">
              + Currency / FX
            </button>
          </div>
        </div>

        ${quickPairChipsHtml}

        <!-- Amount + Currency Swap -->
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
          <div class="sm:col-span-4">
            <label class="block text-[10px] font-bold uppercase tracking-wider text-white/50 mb-1">Price / Bill</label>
            <input id="fxCalcAmount" type="number" inputmode="decimal" min="0" step="any" value="${baseAmt}" class="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm font-bold text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-400/40" />
          </div>
          <div class="sm:col-span-3">
            <label class="block text-[10px] font-bold uppercase tracking-wider text-white/50 mb-1">From</label>
            <select id="fxCalcFrom" class="w-full rounded-xl border border-white/15 bg-black/50 px-2.5 py-2 text-xs font-semibold text-white cursor-pointer">
              ${Object.values(allCurrencies).map((c) => `<option value="${esc(c.code)}" class="bg-slate-900" ${c.code === defaultFrom ? 'selected' : ''}>${esc(c.code)}${c.isCustom ? ' ★' : ''}</option>`).join('')}
            </select>
          </div>
          <div class="sm:col-span-2 flex justify-center">
            <button type="button" id="fxSwapBtn" title="Swap currencies" class="w-full sm:w-9 h-9 rounded-xl bg-white/10 hover:bg-sky-500/30 border border-white/15 flex items-center justify-center text-sky-200 cursor-pointer transition-all">
              ${ICONS.arrowLeftRight}
            </button>
          </div>
          <div class="sm:col-span-3">
            <label class="block text-[10px] font-bold uppercase tracking-wider text-white/50 mb-1">To</label>
            <select id="fxCalcTo" class="w-full rounded-xl border border-white/15 bg-black/50 px-2.5 py-2 text-xs font-semibold text-white cursor-pointer">
              ${Object.values(allCurrencies).map((c) => `<option value="${esc(c.code)}" class="bg-slate-900" ${c.code === defaultTo ? 'selected' : ''}>${esc(c.code)}${c.isCustom ? ' ★' : ''}</option>`).join('')}
            </select>
          </div>
        </div>

        <!-- Tax & Tip Presets -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <div class="flex items-center justify-between text-[10px] text-white/55">
              <span class="font-bold uppercase tracking-wider">Sales / Hotel Tax %</span>
              <span class="tabular-nums text-white/80 font-semibold">${quickCalcState.taxPct}%</span>
            </div>
            <div class="flex flex-wrap gap-1">
              ${[0, 7.25, 9.5, 12, 15].map((pct) => `
                <button type="button" data-fx-tax="${pct}" class="px-2 py-0.5 rounded-lg border text-[10px] font-semibold cursor-pointer ${Number(quickCalcState.taxPct) === pct ? 'bg-orange-500/25 border-orange-400/50 text-orange-100' : 'bg-black/35 border-white/10 text-white/60 hover:text-white'}">${pct}%</button>
              `).join('')}
            </div>
          </div>

          <div class="space-y-1">
            <div class="flex items-center justify-between text-[10px] text-white/55">
              <span class="font-bold uppercase tracking-wider">Tip / Service %</span>
              <span class="tabular-nums text-white/80 font-semibold">${quickCalcState.tipPct}%</span>
            </div>
            <div class="flex flex-wrap gap-1">
              ${[0, 10, 15, 18, 20].map((pct) => `
                <button type="button" data-fx-tip="${pct}" class="px-2 py-0.5 rounded-lg border text-[10px] font-semibold cursor-pointer ${Number(quickCalcState.tipPct) === pct ? 'bg-sky-500/25 border-sky-400/50 text-sky-100' : 'bg-black/35 border-white/10 text-white/60 hover:text-white'}">${pct}%</button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Live Result Readout -->
        <div class="rounded-2xl bg-black/45 border border-sky-400/25 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-sky-300">Total Converted</div>
            <div class="text-xl sm:text-2xl font-bold bg-gradient-to-r from-orange-300 to-sky-300 bg-clip-text text-transparent tabular-nums mt-0.5">
              ${esc(formatMoney(converted, defaultTo))}
            </div>
            <div class="text-[10px] text-white/50 tabular-nums mt-0.5">
              ${esc(formatMoney(withTaxTip, defaultFrom))} incl. tax/tip · 1 ${defaultFrom} = ${fxData.rate >= 10 ? fxData.rate.toFixed(2) : fxData.rate.toFixed(4)} ${defaultTo}
              ${budget.foreignFeePct > 0 && defaultFrom !== defaultTo ? ` (+${budget.foreignFeePct}% card fee)` : ''}
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/8 border border-white/12 text-white/70">
            ${fxData.isManual ? 'Custom Rate' : fxData.isLive ? `Live · ${esc(fxData.updatedDate || 'Today')}` : 'Offline Est.'}
          </span>
        </div>
      </div>
    `;

    fxEl.querySelectorAll('[data-fx-quick-pair]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quickCalcState.fromCur = btn.dataset.fxQuickPair;
        quickCalcState.toCur = homeCur;
        renderSplitAndFxTab(analytics);
      });
    });

    document.getElementById('fxRefreshRatesBtn')?.addEventListener('click', async () => {
      showToast('Refreshing live exchange rates…');
      await refreshExchangeRates(true);
      showToast('Exchange rates updated');
    });

    document.getElementById('fxOpenSettingsBtn')?.addEventListener('click', openCurrencySettingsModal);

    document.getElementById('fxCalcAmount')?.addEventListener('input', (e) => {
      quickCalcState.amount = Math.max(0, Number(e.target.value) || 0);
      renderSplitAndFxTab(analytics);
      const inp = document.getElementById('fxCalcAmount');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    });

    document.getElementById('fxCalcFrom')?.addEventListener('change', (e) => {
      quickCalcState.fromCur = e.target.value;
      renderSplitAndFxTab(analytics);
    });

    document.getElementById('fxCalcTo')?.addEventListener('change', (e) => {
      quickCalcState.toCur = e.target.value;
      renderSplitAndFxTab(analytics);
    });

    document.getElementById('fxSwapBtn')?.addEventListener('click', () => {
      const tmp = quickCalcState.fromCur;
      quickCalcState.fromCur = quickCalcState.toCur;
      quickCalcState.toCur = tmp;
      renderSplitAndFxTab(analytics);
    });

    fxEl.querySelectorAll('[data-fx-tax]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quickCalcState.taxPct = Number(btn.dataset.fxTax) || 0;
        renderSplitAndFxTab(analytics);
      });
    });

    fxEl.querySelectorAll('[data-fx-tip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quickCalcState.tipPct = Number(btn.dataset.fxTip) || 0;
        renderSplitAndFxTab(analytics);
      });
    });
  }
}

/**
 * Master Budget Renderer
 */
export function renderBudget() {
  const state = appStore.state;
  if (!state) return;
  if (!state.budget || !Array.isArray(state.budget.travelers)) {
    state.budget = normalizeBudgetState(state.budget, null);
  }
  syncTravelerCountsOnBudget(state.budget);

  const analytics = getBudgetAnalytics(state);
  const pillBtn = document.getElementById('budgetCurrencyPillBtn');
  if (pillBtn) {
    const h = getCurrencyMeta(analytics.homeCur, state.budget);
    const tc = analytics.tripCurrencies;
    let label = h.code;
    if (tc.length > 0) {
      const shown = tc.slice(0, 2).join(' · ');
      label = `${h.code} → ${shown}${tc.length > 2 ? ` +${tc.length - 2}` : ''}`;
    }
    pillBtn.innerHTML = `<span>${esc(label)}</span>`;
  }

  renderAutoSuggestBanner(state.budget);
  renderKpiStrip(analytics);
  renderCategorySpendBar(analytics);
  renderBudgetTabChrome(analytics);
  renderExpensesTab(analytics);
  renderTravelersTab(analytics);
  renderSplitAndFxTab(analytics);
}

/**
 * ============================================================================
 * MODAL 1: ADD / EDIT BUDGET EXPENSE (Unified Categories, Currency, Split & For)
 * ============================================================================
 */
export function openBudgetModal(itemId = null) {
  const state = appStore.state;
  const budget = state.budget;
  const homeCur = budget.homeCurrency || 'USD';
  const activeTripCurs = getActiveTripCurrencies(budget);
  const defaultCur = activeTripCurs[0] || homeCur;
  const allCurrencies = getAllCurrencies(budget);
  const travelers = Array.isArray(budget.travelers) ? budget.travelers : [];
  const adultTravelers = travelers.filter((t) => t.group === 'adult');
  const splitPool = adultTravelers.length > 0 ? adultTravelers : travelers;
  const existing = itemId ? budget.items.find((i) => i.id === itemId) : null;

  let selectedCategory = existing ? inferBudgetCategory(existing) : 'hotel';
  let selectedCurrency = existing?.currency || defaultCur;
  let selectedPaidBy = existing?.paidById || '';
  const initialEntries = existing
    ? (Array.isArray(existing.finalEntries) && existing.finalEntries.length > 0
        ? existing.finalEntries.map((e) => ({
            ...e,
            assigneeIds: [...(e.assigneeIds || [])],
            forTravelerId: e.forTravelerId || ''
          }))
        : (existing.final !== null && existing.final !== '' && !Number.isNaN(Number(existing.final))
            ? [{ id: uid('fe'), detail: 'Final Cost', amount: Number(existing.final), currency: selectedCurrency, assigneeIds: [], forTravelerId: '', paidById: selectedPaidBy }]
            : []))
    : [];
  let modalEntries = initialEntries;

  const allCats = getAllCategories();
  const selectedMeta = allCats[selectedCategory] || getCategoryMeta('stop');
  const inp = 'w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition-all';

  const dropdownItemsHtml = Object.values(allCats).map((meta) => `
    <button
      type="button"
      data-cat-option="${esc(meta.id)}"
      class="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition-all duration-150 hover:bg-white/10 cursor-pointer ${selectedCategory === meta.id ? 'bg-sky-500/20 border border-sky-400/35' : 'border border-transparent'}"
    >
      <div class="flex items-center gap-2.5 min-w-0">
        <span class="w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${meta.style}">${ICONS[meta.icon] || ICONS.star}</span>
        <span class="text-xs sm:text-sm font-medium text-white truncate">${esc(meta.label)}</span>
      </div>
      ${meta.isCustom ? `<span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-400/20 text-orange-200">Custom</span>` : ''}
    </button>
  `).join('');

  const splitOptionsHtml = `<option value="" class="bg-slate-900">Split: All Adults</option>` +
    splitPool.map((t) => `<option value="${esc(t.id)}" class="bg-slate-900">Split: ${esc(t.name)} Only</option>`).join('');

  const forOptionsHtml = `<option value="" class="bg-slate-900">For: Any / All</option>` +
    travelers.map((t) => `<option value="${esc(t.id)}" class="bg-slate-900">For: ${esc(t.name)}</option>`).join('');

  const paidByOptionsHtml = `<option value="" class="bg-slate-900">Not tracked</option>` +
    splitPool.map((t) => `<option value="${esc(t.id)}" class="bg-slate-900" ${selectedPaidBy === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('');

  const priorityCodes = [homeCur, ...activeTripCurs].filter((c, i, a) => allCurrencies[c] && a.indexOf(c) === i);
  const prioritySet = new Set(priorityCodes);
  const orderedCurrencies = [
    ...priorityCodes.map((c) => allCurrencies[c]),
    ...Object.values(allCurrencies).filter((c) => !prioritySet.has(c.code))
  ];

  openModal({
    title: existing ? 'Edit Budget Expense' : 'Add Budget Expense',
    bodyHtml: `
      <div class="space-y-4">
        <div class="relative space-y-2">
          <div class="flex items-center justify-between gap-2">
            <label class="block text-xs font-semibold text-white/65">Shared Trip Category</label>
            <button id="bQuickNewCatBtn" type="button" class="text-[11px] font-semibold text-sky-300 hover:text-sky-200 cursor-pointer">+ Manage Categories</button>
          </div>
          <button
            id="bCatTrigger"
            type="button"
            class="w-full flex items-center justify-between gap-3 rounded-2xl border border-white/15 hover:border-sky-400/40 bg-black/45 px-3.5 py-2.5 text-left transition-all cursor-pointer"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <span id="bCatIconBadge" class="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${selectedMeta.style}">
                ${ICONS[selectedMeta.icon] || ICONS.wallet}
              </span>
              <div class="min-w-0">
                <div id="bCatTriggerLabel" class="text-sm font-semibold text-white truncate">${esc(selectedMeta.label)}</div>
                <div class="text-[10px] text-white/45">Shared across Schedule, Booki &amp; Budget</div>
              </div>
            </div>
            <span id="bCatChevron" class="text-white/60 transition-transform duration-300 shrink-0">${ICONS.chevronDown}</span>
          </button>

          <div id="bCatMenu" class="hidden rounded-2xl border border-white/20 bg-[#141720]/98 backdrop-blur-2xl p-2 space-y-1 shadow-2xl shadow-black/70 max-h-56 overflow-y-auto animate-slideDown">
            ${dropdownItemsHtml}
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div class="sm:col-span-2">
            <label class="block text-xs font-semibold text-white/65 mb-1">Expense Name</label>
            <input id="bLabel" placeholder="e.g. Hotels, Shopping, Food Estimate" class="${inp}" value="${esc(existing ? existing.label : selectedMeta.defaultName)}" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-white/65 mb-1">Currency</label>
            <select id="bCurrency" class="${inp} text-xs">${getSupportedCurrencyOptionsHtml(selectedCurrency, { budget })}</select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-semibold text-white/65 mb-1">Estimated Cost</label>
            <input id="bEst" type="number" min="0" step="any" value="${existing ? (Number(existing.estimated) || 0) : 100}" class="${inp} tabular-nums" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-white/65 mb-1">Paid By <span class="text-white/40 font-normal">(Optional)</span></label>
            <select id="bPaidBy" class="${inp} text-xs">${paidByOptionsHtml}</select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-white/65 mb-1">Note <span class="text-white/40 font-normal">(Optional)</span></label>
          <input id="bNote" placeholder="e.g. 3 nights across 2 cities" class="${inp}" value="${esc(existing ? (existing.note || '') : '')}" />
        </div>

        <!-- Itemized Final Details & Splits -->
        <div class="rounded-2xl border border-sky-400/25 bg-sky-500/[0.06] p-3.5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-xs font-semibold text-sky-200 flex items-center gap-1.5">
                <span>${ICONS.receipt}</span>
                <span>Final Detail Breakdown &amp; Splits</span>
              </div>
              <p class="text-[11px] text-white/50 mt-0.5">Choose Split All or an Adult, and optionally tag who it's for (e.g. For: Mylah).</p>
            </div>
            <div class="text-right shrink-0">
              <div class="text-[10px] uppercase tracking-wider text-white/45 font-bold">Final Sum (${esc(homeCur)})</div>
              <div id="bModalFinalSum" class="text-base font-bold bg-gradient-to-r from-orange-300 to-sky-300 bg-clip-text text-transparent tabular-nums">$0.00</div>
            </div>
          </div>

          <div id="bModalEntriesList" class="space-y-1.5 max-h-36 overflow-y-auto pr-0.5"></div>

          <div class="space-y-1.5 pt-1">
            <input id="bNewEntryDetail" type="text" placeholder="${esc(selectedMeta.placeholder)}" class="w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <select id="bNewEntryAssignee" class="rounded-xl border border-white/15 bg-black/45 px-2.5 py-2 text-xs text-white cursor-pointer">${splitOptionsHtml}</select>
              <select id="bNewEntryForTraveler" class="rounded-xl border border-rose-400/25 bg-black/45 px-2.5 py-2 text-xs text-white cursor-pointer">${forOptionsHtml}</select>
            </div>
            <div class="flex items-center gap-1.5">
              <input id="bNewEntryAmount" type="number" min="0" step="any" placeholder="Amount" class="flex-1 rounded-xl border border-sky-400/25 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-right text-sky-100 placeholder:text-white/30 focus:outline-none tabular-nums" />
              <select id="bNewEntryCur" class="w-24 rounded-xl border border-white/15 bg-black/45 px-2 py-2 text-xs font-semibold text-white cursor-pointer">
                ${orderedCurrencies.map((c) => `<option value="${esc(c.code)}" class="bg-slate-900" ${c.code === selectedCurrency ? 'selected' : ''}>${esc(c.code)}</option>`).join('')}
              </select>
              <button id="bAddEntryBtn" type="button" class="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-sky-500 hover:from-orange-400 hover:to-sky-400 text-white text-xs font-semibold shadow-md cursor-pointer shrink-0">+ Add</button>
            </div>
          </div>
        </div>
      </div>
    `,
    footerButtons: [
      { label: 'Cancel', onClick: closeModal },
      {
        label: existing ? 'Save Changes' : 'Add Expense',
        variant: 'primary',
        onClick: () => {
          const pendingDetail = document.getElementById('bNewEntryDetail')?.value.trim() || '';
          const pendingAmtRaw = document.getElementById('bNewEntryAmount')?.value.trim() || '';
          const pendingAssignee = document.getElementById('bNewEntryAssignee')?.value || '';
          const pendingFor = document.getElementById('bNewEntryForTraveler')?.value || '';
          const pendingCur = document.getElementById('bNewEntryCur')?.value || selectedCurrency;
          if (pendingAmtRaw !== '') {
            const forTrv = travelers.find((t) => t.id === pendingFor);
            const splitTrv = splitPool.find((t) => t.id === pendingAssignee);
            modalEntries.push({
              id: uid('fe'),
              detail: pendingDetail || (forTrv ? `For ${forTrv.name}` : splitTrv ? `${splitTrv.name}'s share` : 'Receipt'),
              amount: Math.max(0, Number(pendingAmtRaw) || 0),
              currency: pendingCur,
              assigneeIds: pendingAssignee ? [pendingAssignee] : [],
              forTravelerId: pendingFor,
              paidById: document.getElementById('bPaidBy')?.value || ''
            });
          }

          const label = document.getElementById('bLabel')?.value.trim() || '';
          if (!label) return showToast('Please enter an expense name', 'error');

          const currency = document.getElementById('bCurrency')?.value || homeCur;
          const estimated = Math.max(0, Number(document.getElementById('bEst').value) || 0);
          const note = document.getElementById('bNote').value.trim();
          const paidById = document.getElementById('bPaidBy')?.value || '';

          const tempRow = { currency, finalEntries: modalEntries, final: null };
          const computedFinal = modalEntries.length > 0 ? getItemFinalCost(tempRow, budget) : null;

          if (existing) {
            existing.category = selectedCategory;
            existing.label = label;
            existing.currency = currency;
            existing.estimated = estimated;
            existing.final = computedFinal;
            existing.finalEntries = modalEntries;
            existing.note = note;
            existing.paidById = paidById;
            syncBudgetRowBackToSource(existing);
            if (modalEntries.length > 0) appStore.expandedBudgetIds.add(existing.id);
            showToast('Expense updated');
          } else {
            const newId = uid('cost');
            budget.items.push({
              id: newId,
              category: selectedCategory,
              label,
              currency,
              estimated,
              final: computedFinal,
              finalEntries: modalEntries,
              note,
              assigneeIds: [],
              paidById,
              sourceType: 'manual',
              sourceId: '',
              sourceDayId: '',
              sourceBadge: '',
              isExcluded: false
            });
            if (modalEntries.length > 0) appStore.expandedBudgetIds.add(newId);
            showToast('Expense added');
          }

          closeModal();
          renderBudget();
          updateBudgetTotals(true);
          scheduleCloudSave();
        }
      }
    ]
  });

  const triggerBtn = document.getElementById('bCatTrigger');
  const menuEl = document.getElementById('bCatMenu');
  const chevronEl = document.getElementById('bCatChevron');
  const iconBadgeEl = document.getElementById('bCatIconBadge');
  const triggerLabelEl = document.getElementById('bCatTriggerLabel');
  const labelInp = document.getElementById('bLabel');
  const curSel = document.getElementById('bCurrency');
  const entryCurSel = document.getElementById('bNewEntryCur');
  const detailInp = document.getElementById('bNewEntryDetail');
  const amtInp = document.getElementById('bNewEntryAmount');
  const assigneeSel = document.getElementById('bNewEntryAssignee');
  const forSel = document.getElementById('bNewEntryForTraveler');
  const entriesListEl = document.getElementById('bModalEntriesList');
  const finalSumEl = document.getElementById('bModalFinalSum');

  const travelerById = new Map(travelers.map((t) => [t.id, t]));

  function renderModalEntries(animateSum = false) {
    const sumHome = modalEntries.reduce(
      (acc, e) => acc + convertToHomeCurrency(e.amount, e.currency || selectedCurrency, budget),
      0
    );
    finalSumEl.textContent = formatMoney(sumHome, homeCur);
    if (animateSum) {
      finalSumEl.classList.remove('animate-budgetPop');
      void finalSumEl.offsetWidth;
      finalSumEl.classList.add('animate-budgetPop');
    }

    if (modalEntries.length === 0) {
      entriesListEl.innerHTML = `<div class="rounded-xl border border-dashed border-white/10 bg-black/25 px-3 py-2 text-[11px] text-white/40 text-center">No final items added yet — add individual or split costs below.</div>`;
      return;
    }

    entriesListEl.innerHTML = modalEntries.map((entry) => {
      const splitTrv = entry.assigneeIds?.[0] ? travelerById.get(entry.assigneeIds[0]) : null;
      const forTrv = entry.forTravelerId ? travelerById.get(entry.forTravelerId) : null;
      return `
        <div class="flex items-center justify-between gap-2 rounded-xl bg-black/40 border border-white/10 px-3 py-1.5 animate-rowEnter">
          <div class="flex flex-wrap items-center gap-1.5 min-w-0">
            <span class="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-orange-400 to-sky-400 shrink-0"></span>
            <span class="text-xs text-white/90 truncate">${esc(entry.detail)}</span>
            ${splitTrv
              ? `<span class="px-1.5 py-0.2 rounded-full text-[9px] font-bold ${(TRAVELER_COLORS[splitTrv.color] || TRAVELER_COLORS.sky).chip}">${esc(splitTrv.name)}</span>`
              : `<span class="px-1.5 py-0.2 rounded-full bg-white/10 text-[9px] font-semibold text-white/65">Split All</span>`
            }
            ${forTrv ? `<span class="px-1.5 py-0.2 rounded-full text-[9px] font-bold ${(TRAVELER_COLORS[forTrv.color] || TRAVELER_COLORS.rose).chip}">For: ${esc(forTrv.name)}</span>` : ''}
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-xs font-bold text-sky-200 tabular-nums">${esc(formatMoney(entry.amount, entry.currency || selectedCurrency))}</span>
            <button type="button" data-modal-del-entry="${esc(entry.id)}" class="p-1 rounded-lg text-white/45 hover:text-rose-300 hover:bg-rose-500/20 cursor-pointer">${ICONS.close}</button>
          </div>
        </div>
      `;
    }).join('');

    entriesListEl.querySelectorAll('[data-modal-del-entry]').forEach((delBtn) => {
      delBtn.addEventListener('click', () => {
        modalEntries = modalEntries.filter((e) => e.id !== delBtn.dataset.modalDelEntry);
        renderModalEntries(true);
      });
    });
  }

  const addModalEntry = () => {
    const amtRaw = amtInp.value.trim();
    if (amtRaw === '') return showToast('Enter an amount first', 'error');
    const assigneeId = assigneeSel?.value || '';
    const forTravelerId = forSel?.value || '';
    const forTrv = travelers.find((t) => t.id === forTravelerId);
    const splitTrv = splitPool.find((t) => t.id === assigneeId);
    const detail = detailInp.value.trim() || (forTrv ? `For ${forTrv.name}` : splitTrv ? `${splitTrv.name}'s share` : 'Receipt');
    modalEntries.push({
      id: uid('fe'),
      detail,
      amount: Math.max(0, Number(amtRaw) || 0),
      currency: entryCurSel?.value || selectedCurrency,
      assigneeIds: assigneeId ? [assigneeId] : [],
      forTravelerId,
      paidById: document.getElementById('bPaidBy')?.value || ''
    });
    detailInp.value = '';
    amtInp.value = '';
    detailInp.focus();
    renderModalEntries(true);
  };

  document.getElementById('bAddEntryBtn')?.addEventListener('click', addModalEntry);
  amtInp?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addModalEntry();
    }
  });

  curSel?.addEventListener('change', () => {
    selectedCurrency = curSel.value;
    if (entryCurSel) entryCurSel.value = selectedCurrency;
    renderModalEntries(false);
  });

  triggerBtn?.addEventListener('click', () => {
    const isHidden = menuEl.classList.contains('hidden');
    menuEl.classList.toggle('hidden');
    chevronEl.classList.toggle('rotate-180', isHidden);
  });

  menuEl?.querySelectorAll('[data-cat-option]').forEach((optBtn) => {
    optBtn.addEventListener('click', () => {
      selectedCategory = optBtn.dataset.catOption;
      const meta = allCats[selectedCategory] || getCategoryMeta('stop');
      iconBadgeEl.className = `w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 animate-budgetPop ${meta.style}`;
      iconBadgeEl.innerHTML = ICONS[meta.icon] || ICONS.star;
      triggerLabelEl.textContent = meta.label;
      detailInp.placeholder = meta.placeholder;

      if (!existing) {
        labelInp.value = meta.defaultName || meta.label;
      }

      menuEl.classList.add('hidden');
      chevronEl.classList.remove('rotate-180');
    });
  });

  document.getElementById('bQuickNewCatBtn')?.addEventListener('click', () => {
    plannerHooks.openCustomCategoriesModal({ type: 'budget', itemId });
  });

  renderModalEntries(false);
}

/**
 * ============================================================================
 * MODAL 2: ADD / EDIT TRAVELER PROFILE (Address + Adults-Only Est. Share)
 * ============================================================================
 */
export function openTravelerModal(travelerId = null, defaultGroup = 'adult') {
  const budget = appStore.state.budget;
  if (!Array.isArray(budget.travelers)) budget.travelers = [];
  const existing = travelerId ? budget.travelers.find((t) => t.id === travelerId) : null;
  const homeCur = budget.homeCurrency || 'USD';
  const curSym = getCurrencySymbol(homeCur, budget);

  let selectedGroup = existing?.group || defaultGroup || 'adult';
  let selectedColor = existing?.color || Object.keys(TRAVELER_COLORS)[budget.travelers.length % 6];
  const inp = 'w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition-all';
  const initEstShare = (selectedGroup === 'adult' && existing?.estShare !== null && existing?.estShare !== '' && existing?.estShare !== undefined && Number.isFinite(Number(existing.estShare)))
    ? Number(existing.estShare)
    : '';

  openModal({
    title: existing ? `Edit Traveler · ${existing.name}` : 'Add Traveler Profile',
    bodyHtml: `
      <div class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-white/65 mb-1">Traveler Name</label>
            <input id="tName" placeholder="e.g. Min, Aki, Mylah" class="${inp}" value="${esc(existing?.name || '')}" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-white/65 mb-1">Age Group</label>
            <div class="grid grid-cols-3 gap-1.5">
              ${Object.entries(TRAVELER_GROUPS).map(([k, g]) => `
                <button type="button" data-trv-group="${k}" class="py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                  selectedGroup === k ? `${g.badge} ring-1 ring-white/50` : 'bg-black/35 border-white/10 text-white/60 hover:text-white'
                }">${esc(g.label)}</button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div id="tAddressWrap" class="${selectedGroup === 'adult' ? 'sm:col-span-2' : 'sm:col-span-3'}">
            <label class="block text-xs font-semibold text-white/65 mb-1">Address <span class="text-white/40 font-normal">(Pickup, Home or Hotel)</span></label>
            <input id="tAddress" placeholder="e.g. 123 Main St, La Puente, CA" class="${inp}" value="${esc(existing?.address || '')}" />
          </div>
          <div id="tEstShareWrap" class="${selectedGroup === 'adult' ? '' : 'hidden'}">
            <label class="block text-xs font-semibold text-sky-300/90 mb-1">Est. Share (${esc(homeCur)})</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-sky-300/75">${esc(curSym)}</span>
              <input id="tEstShare" type="number" inputmode="decimal" min="0" step="any" placeholder="0.00" value="${initEstShare}" class="${inp} pl-7 text-right tabular-nums border-sky-400/30" />
            </div>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-white/65 mb-1.5">Badge Color (Used in Expense Split Chips)</label>
          <div class="flex flex-wrap gap-2">
            ${Object.entries(TRAVELER_COLORS).map(([k, c]) => `
              <button type="button" data-trv-color="${k}" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold cursor-pointer transition-all ${c.chip} ${
                selectedColor === k ? 'ring-2 ring-white scale-105' : 'opacity-65 hover:opacity-100'
              }">
                <span class="w-2 h-2 rounded-full ${c.dot}"></span>
                <span>${esc(c.label)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-white/65 mb-1">Dietary / Allergy Notes</label>
            <input id="tDietary" placeholder="e.g. Vegetarian, No shellfish, Baby formula" class="${inp}" value="${esc(existing?.dietary || '')}" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-white/65 mb-1">Room, Seat &amp; Gear Needs</label>
            <input id="tGear" placeholder="e.g. Window seat, Car seat, Crib, High chair" class="${inp}" value="${esc(existing?.gearNeeds || '')}" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-white/65 mb-1">Airline / Loyalty / Travel Perks</label>
          <input id="tLoyalty" placeholder="e.g. TSA PreCheck, Delta SkyMiles, Marriott Gold" class="${inp}" value="${esc(existing?.loyalty || '')}" />
        </div>

        <div>
          <label class="block text-xs font-semibold text-white/65 mb-1">Other Important Trip Notes</label>
          <textarea id="tNotes" rows="2" placeholder="e.g. Emergency contact name, medication reminders (avoid sensitive ID numbers)" class="${inp}">${esc(existing?.notes || '')}</textarea>
        </div>

        <label class="flex items-center gap-2.5 cursor-pointer select-none">
          <input id="tDocReady" type="checkbox" ${existing?.docReady ? 'checked' : ''} class="w-4 h-4 rounded accent-emerald-400 cursor-pointer" />
          <span class="text-xs font-medium text-emerald-200">ID / Passport &amp; travel documents verified ready</span>
        </label>
      </div>
    `,
    footerButtons: [
      { label: 'Cancel', onClick: closeModal },
      {
        label: existing ? 'Save Traveler' : 'Add Traveler',
        variant: 'primary',
        onClick: () => {
          const name = document.getElementById('tName').value.trim();
          if (!name) return showToast('Please enter a traveler name', 'error');

          const isAdult = selectedGroup === 'adult';
          const estShareRaw = document.getElementById('tEstShare')?.value.trim() || '';
          const estShare = (isAdult && estShareRaw !== '' && Number.isFinite(Number(estShareRaw)))
            ? Math.max(0, Number(estShareRaw))
            : null;

          const payload = {
            id: existing ? existing.id : uid('trv'),
            name,
            group: selectedGroup,
            color: selectedColor,
            address: document.getElementById('tAddress').value.trim(),
            estShare,
            dietary: document.getElementById('tDietary').value.trim(),
            gearNeeds: document.getElementById('tGear').value.trim(),
            loyalty: document.getElementById('tLoyalty').value.trim(),
            notes: document.getElementById('tNotes').value.trim(),
            docReady: Boolean(document.getElementById('tDocReady').checked)
          };

          if (existing) {
            Object.assign(existing, payload);
            showToast(`Updated ${name}`);
          } else {
            budget.travelers.push(payload);
            showToast(`Added ${name} to trip`);
          }

          syncTravelerCountsOnBudget(budget);
          closeModal();
          renderBudget();
          scheduleCloudSave();
        }
      }
    ]
  });

  const estShareWrap = document.getElementById('tEstShareWrap');
  const addrWrap = document.getElementById('tAddressWrap');

  document.querySelectorAll('[data-trv-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedGroup = btn.dataset.trvGroup;
      const isAdult = selectedGroup === 'adult';
      estShareWrap?.classList.toggle('hidden', !isAdult);
      if (addrWrap) {
        addrWrap.classList.toggle('sm:col-span-2', isAdult);
        addrWrap.classList.toggle('sm:col-span-3', !isAdult);
      }
      document.querySelectorAll('[data-trv-group]').forEach((b) => {
        const k = b.dataset.trvGroup;
        const active = k === selectedGroup;
        b.className = `py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
          active ? `${TRAVELER_GROUPS[k].badge} ring-1 ring-white/50` : 'bg-black/35 border-white/10 text-white/60 hover:text-white'
        }`;
      });
    });
  });

  document.querySelectorAll('[data-trv-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedColor = btn.dataset.trvColor;
      document.querySelectorAll('[data-trv-color]').forEach((b) => {
        const k = b.dataset.trvColor;
        const active = k === selectedColor;
        b.className = `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold cursor-pointer transition-all ${TRAVELER_COLORS[k].chip} ${
          active ? 'ring-2 ring-white scale-105' : 'opacity-65 hover:opacity-100'
        }`;
      });
    });
  });

  setTimeout(() => document.getElementById('tName')?.focus(), 100);
}

/**
 * ============================================================================
 * MODAL 3: MULTI-COUNTRY CURRENCY SETTINGS + ADD / MANAGE CUSTOM CURRENCIES
 * ============================================================================
 */
export function openCurrencySettingsModal() {
  const budget = appStore.state.budget;
  if (!Array.isArray(budget.customCurrencies)) budget.customCurrencies = [];
  const fieldCls = 'w-full h-10 rounded-xl border border-white/15 bg-black/45 px-3 text-xs text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition-all';
  const compactFieldCls = 'w-full h-[38px] rounded-xl border border-white/15 bg-black/45 px-3 text-xs text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition-all';

  let draftHomeCur = budget.homeCurrency || 'USD';
  let draftTripCurrencies = [...getActiveTripCurrencies(budget)];
  let draftManualRates = { ...(budget.manualRates || {}) };
  let draftFeePct = Number(budget.foreignFeePct) || 0;

  const syncDraftFromDom = () => {
    const homeEl = document.getElementById('fxHomeCur');
    const feeEl = document.getElementById('fxFeePct');
    if (homeEl?.value) {
      draftHomeCur = homeEl.value;
      draftTripCurrencies = draftTripCurrencies.filter((c) => c !== draftHomeCur);
    }
    if (feeEl) {
      draftFeePct = Math.max(0, Math.min(15, Number(feeEl.value) || 0));
    }
    document.querySelectorAll('[data-trip-cur-rate]').forEach((rateInp) => {
      const code = rateInp.dataset.tripCurRate;
      const val = rateInp.value.trim();
      if (val !== '' && Number(val) > 0) draftManualRates[code] = Number(val);
      else delete draftManualRates[code];
    });
  };

  const renderModal = () => {
    const allCurrencies = getAllCurrencies(budget);
    const availableToAdd = Object.values(allCurrencies).filter(
      (c) => c.code !== draftHomeCur && !draftTripCurrencies.includes(c.code)
    );

    const activeTripRowsHtml = draftTripCurrencies.length === 0
      ? `<div class="rounded-xl border border-dashed border-white/12 bg-black/25 px-3 py-3 text-center text-[11px] text-white/45">No destination currencies added yet. Add 1 or more countries below for multi-country trips.</div>`
      : draftTripCurrencies.map((code) => {
          const meta = getCurrencyMeta(code, budget);
          const liveRateInfo = getEffectiveExchangeRate(draftHomeCur, code, {
            ...budget,
            homeCurrency: draftHomeCur,
            manualRates: {},
            manualRate: null
          });
          const lockedVal = draftManualRates[code] || '';
          return `
            <div class="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-xl bg-black/45 border border-white/12 px-3 py-2">
              <div class="min-w-0 flex-1">
                <div class="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>${esc(meta.code)}</span>
                  <span class="text-sky-300">(${esc(meta.symbol.trim())})</span>
                  <span class="font-normal text-white/65 truncate">— ${esc(meta.name)}</span>
                </div>
                <div class="text-[10px] text-white/45 tabular-nums">
                  Live: 1 ${esc(draftHomeCur)} = ${liveRateInfo.rate >= 10 ? liveRateInfo.rate.toFixed(2) : liveRateInfo.rate.toFixed(4)} ${esc(code)}
                </div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <input
                  type="number"
                  step="any"
                  min="0"
                  data-trip-cur-rate="${esc(code)}"
                  value="${lockedVal}"
                  placeholder="Lock rate"
                  title="Optional: lock your exact cash/card exchange rate for ${esc(code)} per 1 ${esc(draftHomeCur)}"
                  class="w-24 h-8 rounded-lg border border-white/15 bg-black/50 px-2 text-[11px] text-right text-sky-100 placeholder:text-white/30 tabular-nums focus:outline-none focus:ring-1 focus:ring-sky-400/50"
                />
                <button
                  type="button"
                  data-remove-trip-cur="${esc(code)}"
                  title="Remove ${esc(code)} from trip"
                  class="w-8 h-8 rounded-lg flex items-center justify-center text-white/45 hover:text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                >${ICONS.close}</button>
              </div>
            </div>
          `;
        }).join('');

    const customListHtml = budget.customCurrencies.length === 0
      ? `<p class="text-[11px] text-white/45 leading-relaxed">No custom currencies added yet. Add any world or custom currency above (e.g. MMK, MYR, IDR, KWD).</p>`
      : budget.customCurrencies.map((c) => `
          <div class="flex items-center justify-between gap-2 rounded-xl bg-black/40 border border-white/10 px-3 py-2">
            <div class="min-w-0">
              <div class="text-xs font-bold text-white flex items-center gap-1.5">
                <span>${esc(c.code)}</span>
                <span class="text-sky-300">(${esc(c.symbol.trim())})</span>
                <span class="font-normal text-white/70 truncate">— ${esc(c.name)}</span>
              </div>
              <div class="text-[10px] text-white/50 tabular-nums">
                ${c.ratePerHome ? `Custom rate: 1 ${esc(draftHomeCur)} = ${c.ratePerHome} ${esc(c.code)}` : 'Auto live FX rate (if ISO code)'}
                · ${c.decimals} decimal${c.decimals === 1 ? '' : 's'}
              </div>
            </div>
            <button type="button" data-del-custom-cur="${esc(c.code)}" title="Delete custom currency" class="p-1.5 rounded-lg text-white/45 hover:text-rose-300 hover:bg-rose-500/20 cursor-pointer shrink-0">
              ${ICONS.trash}
            </button>
          </div>
        `).join('');

    const feePresets = [0, 1, 2.5, 3];

    openModal({
      title: 'Currency & Multi-Country FX Settings',
      bodyHtml: `
        <div class="space-y-4">
          <!-- Section 1: Home Currency & Foreign Card Fee (Clean Aligned Stacked Card) -->
          <div class="rounded-2xl bg-black/35 border border-white/14 p-3.5 space-y-3.5">
            <div>
              <label for="fxHomeCur" class="block text-xs font-bold text-white/85 mb-1.5">Home Currency <span class="font-normal text-white/45">(Main Totals)</span></label>
              <select id="fxHomeCur" class="${fieldCls} font-semibold cursor-pointer">
                ${getSupportedCurrencyOptionsHtml(draftHomeCur, { budget, groupTripFirst: false })}
              </select>
            </div>

            <div class="pt-3 border-t border-white/10">
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <label for="fxFeePct" class="text-xs font-bold text-white/85">Foreign Card Fee</label>
                <span class="text-[10px] text-white/45">Applied to foreign-currency items</span>
              </div>
              <div class="grid grid-cols-12 gap-2 items-center">
                <div class="col-span-4 relative">
                  <input
                    id="fxFeePct"
                    type="number"
                    inputmode="decimal"
                    step="0.5"
                    min="0"
                    max="15"
                    value="${draftFeePct}"
                    class="${fieldCls} pr-7 text-right font-bold tabular-nums"
                  />
                  <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-white/45">%</span>
                </div>
                <div class="col-span-8 grid grid-cols-4 gap-1.5">
                  ${feePresets.map((f) => {
                    const isActive = Math.abs(Number(draftFeePct) - f) < 0.001;
                    return `
                      <button
                        type="button"
                        data-quick-fee="${f}"
                        class="h-10 rounded-xl border text-xs font-semibold tabular-nums transition-all cursor-pointer ${
                          isActive
                            ? 'bg-sky-500/25 border-sky-400/60 text-sky-100 shadow-sm'
                            : 'bg-white/[0.06] hover:bg-white/15 border-white/12 text-white/75 hover:text-white'
                        }"
                      >${f}%</button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>

          <!-- Section 2: Multiple Destination / Trip Currencies -->
          <div class="rounded-2xl bg-black/35 border border-white/14 p-3.5 space-y-3">
            <div>
              <div class="text-xs font-bold text-sky-200">Destination / Trip Currencies (${draftTripCurrencies.length})</div>
              <p class="text-[11px] text-white/50 mt-0.5">Add multiple currencies when visiting more than one country in one trip.</p>
            </div>

            <div class="flex items-center gap-2">
              <select id="fxAddTripCurSelect" class="${compactFieldCls} flex-1 cursor-pointer">
                ${availableToAdd.length === 0
                  ? `<option value="" class="bg-slate-900">All listed currencies added</option>`
                  : `<option value="" class="bg-slate-900">Select a country currency to add…</option>` +
                    availableToAdd.map((c) => `<option value="${esc(c.code)}" class="bg-slate-900">${esc(c.code)} (${esc(c.symbol.trim())}) — ${esc(c.name)}${c.isCustom ? ' ★' : ''}</option>`).join('')
                }
              </select>
              <button id="fxAddTripCurBtn" type="button" class="h-[38px] px-4 rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/45 text-xs font-semibold text-white cursor-pointer shrink-0 transition-all">
                + Add
              </button>
            </div>

            <div class="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
              ${activeTripRowsHtml}
            </div>
          </div>

          <!-- Section 3: Add New / Custom Currency Builder -->
          <div class="rounded-2xl border border-sky-400/25 bg-sky-500/[0.06] p-3.5 space-y-3">
            <div>
              <div class="text-xs font-bold text-sky-200 flex items-center gap-1.5">
                <span>${ICONS.currency}</span>
                <span>Add New / Custom Currency</span>
              </div>
              <p class="text-[11px] text-white/50 mt-0.5">Add any missing world currency (auto-fetches live rate) or set your own custom exchange rate.</p>
            </div>

            <div class="grid grid-cols-12 gap-2">
              <div class="col-span-6 sm:col-span-3">
                <label for="newCurCode" class="block text-[10px] font-semibold text-white/60 mb-1">Code</label>
                <input id="newCurCode" maxlength="6" placeholder="MMK" class="${compactFieldCls} uppercase font-bold" />
              </div>
              <div class="col-span-6 sm:col-span-3">
                <label for="newCurSymbol" class="block text-[10px] font-semibold text-white/60 mb-1">Symbol</label>
                <input id="newCurSymbol" maxlength="6" placeholder="K, RM" class="${compactFieldCls}" />
              </div>
              <div class="col-span-12 sm:col-span-6">
                <label for="newCurName" class="block text-[10px] font-semibold text-white/60 mb-1">Currency Name</label>
                <input id="newCurName" placeholder="e.g. Myanmar Kyat, Ringgit" class="${compactFieldCls}" />
              </div>
            </div>

            <div class="grid grid-cols-12 gap-2 items-end">
              <div class="col-span-12 sm:col-span-5">
                <label for="newCurRate" class="block text-[10px] font-semibold text-white/60 mb-1">Rate per 1 ${esc(draftHomeCur)} <span class="text-white/40 font-normal">(Optional)</span></label>
                <input id="newCurRate" type="number" step="any" min="0" placeholder="Leave blank for live FX" class="${compactFieldCls} tabular-nums" />
              </div>
              <div class="col-span-7 sm:col-span-4">
                <label for="newCurDecimals" class="block text-[10px] font-semibold text-white/60 mb-1">Decimals</label>
                <select id="newCurDecimals" class="${compactFieldCls} cursor-pointer">
                  <option value="0" class="bg-slate-900">0 (Whole)</option>
                  <option value="2" class="bg-slate-900" selected>2 (0.00)</option>
                  <option value="3" class="bg-slate-900">3 (0.000)</option>
                  <option value="4" class="bg-slate-900">4 (0.0000)</option>
                </select>
              </div>
              <div class="col-span-5 sm:col-span-3">
                <button id="addCustomCurBtn" type="button" class="w-full h-[38px] px-3 rounded-xl bg-gradient-to-r from-orange-500 to-sky-500 hover:from-orange-400 hover:to-sky-400 text-white text-xs font-semibold shadow-md cursor-pointer transition-all">
                  + Add
                </button>
              </div>
            </div>

            <div class="space-y-1.5 pt-1">${customListHtml}</div>
          </div>
        </div>
      `,
      footerButtons: [
        { label: 'Cancel', onClick: closeModal },
        {
          label: 'Save Currency Settings',
          variant: 'primary',
          onClick: async () => {
            syncDraftFromDom();

            const pendingPick = document.getElementById('fxAddTripCurSelect')?.value || '';
            if (pendingPick && pendingPick !== draftHomeCur && !draftTripCurrencies.includes(pendingPick)) {
              draftTripCurrencies.push(pendingPick);
            }

            budget.homeCurrency = draftHomeCur;
            budget.tripCurrencies = draftTripCurrencies.filter((c) => c !== draftHomeCur);
            budget.tripCurrency = budget.tripCurrencies[0] || '';
            budget.manualRates = { ...draftManualRates };
            budget.manualRate = (budget.tripCurrency && budget.manualRates[budget.tripCurrency]) || null;
            budget.foreignFeePct = draftFeePct;

            closeModal();
            renderBudget();
            scheduleCloudSave();
            await refreshExchangeRates(true);
            showToast(
              budget.tripCurrencies.length > 0
                ? `Currencies saved: ${budget.homeCurrency} → ${budget.tripCurrencies.join(', ')}`
                : `Home currency set to ${budget.homeCurrency}`
            );
          }
        }
      ]
    });

    const refreshFeePresetHighlights = (currentFee) => {
      document.querySelectorAll('[data-quick-fee]').forEach((b) => {
        const val = Number(b.dataset.quickFee);
        const active = Math.abs(currentFee - val) < 0.001;
        b.className = `h-10 rounded-xl border text-xs font-semibold tabular-nums transition-all cursor-pointer ${
          active
            ? 'bg-sky-500/25 border-sky-400/60 text-sky-100 shadow-sm'
            : 'bg-white/[0.06] hover:bg-white/15 border-white/12 text-white/75 hover:text-white'
        }`;
      });
    };

    document.getElementById('fxHomeCur')?.addEventListener('change', () => {
      syncDraftFromDom();
      renderModal();
    });

    document.getElementById('fxFeePct')?.addEventListener('input', (e) => {
      draftFeePct = Math.max(0, Math.min(15, Number(e.target.value) || 0));
      refreshFeePresetHighlights(draftFeePct);
    });

    document.querySelectorAll('[data-quick-fee]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.quickFee) || 0;
        const inpEl = document.getElementById('fxFeePct');
        if (inpEl) inpEl.value = val;
        draftFeePct = val;
        refreshFeePresetHighlights(val);
      });
    });

    document.getElementById('fxAddTripCurBtn')?.addEventListener('click', () => {
      syncDraftFromDom();
      const picked = document.getElementById('fxAddTripCurSelect')?.value || '';
      if (!picked) return showToast('Select a currency to add', 'error');
      if (!draftTripCurrencies.includes(picked) && picked !== draftHomeCur) {
        draftTripCurrencies.push(picked);
      }
      renderModal();
    });

    document.querySelectorAll('[data-remove-trip-cur]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncDraftFromDom();
        const rem = btn.dataset.removeTripCur;
        draftTripCurrencies = draftTripCurrencies.filter((c) => c !== rem);
        delete draftManualRates[rem];
        renderModal();
      });
    });

    document.getElementById('addCustomCurBtn')?.addEventListener('click', async () => {
      syncDraftFromDom();
      const code = String(document.getElementById('newCurCode')?.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      if (code.length < 2) {
        return showToast('Enter a currency code (e.g. MMK, MYR, IDR)', 'error');
      }
      const symbol = document.getElementById('newCurSymbol')?.value.trim() || code;
      const name = document.getElementById('newCurName')?.value.trim() || `${code} Currency`;
      const rawDec = Number(document.getElementById('newCurDecimals')?.value);
      const decimals = VALID_CUSTOM_DECIMALS.includes(rawDec) ? rawDec : 2;
      const rateRaw = document.getElementById('newCurRate')?.value.trim() || '';
      const ratePerHome = rateRaw !== '' && Number(rateRaw) > 0 ? Number(rateRaw) : null;

      const sanitized = sanitizeCustomCurrency({ code, symbol, name, decimals, ratePerHome });
      if (!sanitized) return showToast('Invalid currency code', 'error');

      budget.customCurrencies = budget.customCurrencies.filter((c) => c.code !== sanitized.code);
      budget.customCurrencies.push(sanitized);

      if (sanitized.code !== draftHomeCur && !draftTripCurrencies.includes(sanitized.code)) {
        draftTripCurrencies.push(sanitized.code);
      }
      if (sanitized.ratePerHome) {
        draftManualRates[sanitized.code] = sanitized.ratePerHome;
      }

      scheduleCloudSave();
      await refreshExchangeRates(false);
      showToast(`Added currency ${sanitized.code} (${sanitized.name})`);
      renderModal();
    });

    document.querySelectorAll('[data-del-custom-cur]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncDraftFromDom();
        const delCode = btn.dataset.delCustomCur;
        budget.customCurrencies = budget.customCurrencies.filter((c) => c.code !== delCode);
        draftTripCurrencies = draftTripCurrencies.filter((c) => c !== delCode);
        delete draftManualRates[delCode];
        if (draftHomeCur === delCode) draftHomeCur = 'USD';
        if (budget.tripCurrency === delCode) budget.tripCurrency = draftTripCurrencies[0] || '';
        budget.tripCurrencies = [...draftTripCurrencies];
        scheduleCloudSave();
        renderBudget();
        showToast(`Removed currency ${delCode}`);
        renderModal();
      });
    });
  };

  renderModal();
}