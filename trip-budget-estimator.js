import {
  appStore,
  plannerHooks,
  uid,
  esc,
  resolveCategoryKey,
  getAllCategories,
  getCategoryMeta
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

export const VALID_CUSTOM_DECIMALS = [0, 2, 3, 4];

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

export function isSuggestBannerDismissed(tripId) {
  return fxStore.dismissedSuggestTripId.has(tripId);
}

export function dismissSuggestBanner(tripId) {
  if (tripId) fxStore.dismissedSuggestTripId.add(tripId);
}

export function sanitizeCustomCurrency(raw) {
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

/**
 * Helper: Format multi-currency conversion summary string (e.g. "≈ ¥138,000 · ≈ €846")
 */
export function formatMultiTripConversions(homeAmount, tripCurrencies, budget, { compact = true, maxShown = 3 } = {}) {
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
      plannerHooks.renderBudget();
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
export function detectSuggestedTripCurrencies(trip = appStore.state) {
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

export function syncTravelerCountsOnBudget(budget) {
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
 * TWO-WAY AUTO-SYNC ENGINE: BOOKI & DAY SCHEDULE <-> BUDGET ESTIMATOR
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
    plannerHooks.renderBudget();
  }
  return changed;
}

export function syncBudgetRowBackToSource(row) {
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