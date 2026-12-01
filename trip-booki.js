import {
  ICONS,
  appStore,
  uid,
  esc,
  getStopMapUrl,
  getStopLocationLabel,
  showToast,
  copyTextToClipboard,
  openModal,
  closeModal,
  openConfirmDeleteModal,
  scheduleCloudSave
} from './trip-planner.js';

/**
 * ============================================================================
 * BOOKI CATEGORIES & STATUS METADATA
 * ============================================================================
 */
export const RESERVATION_TYPE_META = {
  hotel: {
    label: 'Hotel / Airbnb',
    shortLabel: 'Hotels',
    icon: 'hotel',
    style: 'bg-gradient-to-br from-indigo-500/25 to-blue-500/20 border-indigo-400/40 text-indigo-300 shadow-indigo-500/15',
    accent: 'bg-gradient-to-r from-indigo-400 via-sky-400 to-transparent',
    rgb: [129, 140, 248],
    titlePlaceholder: 'e.g. The Mission Inn Hotel & Spa · Palm Desert Airbnb',
    providerPlaceholder: 'e.g. Booking.com · Marriott · Airbnb Host',
    locationPlaceholder: 'e.g. 3649 Mission Inn Ave, Riverside, CA',
    startLabel: 'Check-In',
    endLabel: 'Check-Out',
    linkLabelPlaceholder: 'e.g. Marriott, Airbnb',
    codePlaceholder: 'e.g. HTL-849201',
    notePlaceholder: 'e.g. Early check-in requested, door code #4821, parking pass...'
  },
  flight: {
    label: 'Flight',
    shortLabel: 'Flights',
    icon: 'plane',
    style: 'bg-gradient-to-br from-sky-500/25 to-cyan-500/20 border-sky-400/40 text-sky-300 shadow-sky-500/15',
    accent: 'bg-gradient-to-r from-sky-400 via-cyan-300 to-transparent',
    rgb: [56, 189, 248],
    titlePlaceholder: 'e.g. LAX → PSP · Delta DL 1422',
    providerPlaceholder: 'e.g. Delta Air Lines · Terminal 3 · Seats 12A/12B',
    locationPlaceholder: 'e.g. Los Angeles (LAX) → Palm Springs (PSP)',
    startLabel: 'Departure',
    endLabel: 'Arrival',
    linkLabelPlaceholder: 'e.g. Delta Check-In',
    codePlaceholder: 'e.g. PNR-X7K9M2',
    notePlaceholder: 'e.g. Boarding Group 2, 1 carry-on + stroller gate check...'
  },
  car: {
    label: 'Rental Car',
    shortLabel: 'Rental Car',
    icon: 'drive',
    style: 'bg-gradient-to-br from-emerald-500/25 to-teal-500/20 border-emerald-400/40 text-emerald-300 shadow-emerald-500/15',
    accent: 'bg-gradient-to-r from-emerald-400 via-teal-300 to-transparent',
    rgb: [52, 211, 153],
    titlePlaceholder: 'e.g. Midsize SUV · Enterprise',
    providerPlaceholder: 'e.g. Enterprise · Hertz · Turo',
    locationPlaceholder: 'e.g. PSP Airport Rental Center',
    startLabel: 'Pick-Up',
    endLabel: 'Drop-Off',
    linkLabelPlaceholder: 'e.g. Enterprise, Turo',
    codePlaceholder: 'e.g. CAR-559012',
    notePlaceholder: 'e.g. Full-to-full fuel policy, car seat requested, Skip the Counter...'
  },
  restaurant: {
    label: 'Restaurant',
    shortLabel: 'Dining',
    icon: 'food',
    style: 'bg-gradient-to-br from-amber-500/25 to-orange-500/20 border-amber-400/40 text-amber-300 shadow-amber-500/15',
    accent: 'bg-gradient-to-r from-amber-400 via-orange-400 to-transparent',
    rgb: [251, 191, 36],
    titlePlaceholder: 'e.g. Peaks Restaurant · Sunset Dinner',
    providerPlaceholder: 'e.g. OpenTable · Party of 3 (2 Adults, 1 Infant)',
    locationPlaceholder: 'e.g. Mountain Station, Palm Springs, CA',
    startLabel: 'Reservation',
    endLabel: 'End Time',
    linkLabelPlaceholder: 'e.g. Peaks Dining, Menu',
    codePlaceholder: 'e.g. OT-39284',
    notePlaceholder: 'e.g. Window table requested, high chair needed, 15-min grace period...'
  },
  ticket: {
    label: 'Attraction & Tickets',
    shortLabel: 'Tickets',
    icon: 'ticket',
    style: 'bg-gradient-to-br from-rose-500/25 to-fuchsia-500/20 border-rose-400/40 text-rose-300 shadow-rose-500/15',
    accent: 'bg-gradient-to-r from-rose-400 via-fuchsia-400 to-transparent',
    rgb: [251, 113, 133],
    titlePlaceholder: 'e.g. WildLights Day + Night Bundle · Tramway',
    providerPlaceholder: 'e.g. Official Site · 2 Adults, 1 Infant (Free)',
    locationPlaceholder: 'e.g. The Living Desert Zoo, Palm Desert, CA',
    startLabel: 'Start / Entry',
    endLabel: 'End / Exit',
    linkLabelPlaceholder: 'e.g. Tram, 123 Farm',
    codePlaceholder: 'e.g. TKT-904821',
    notePlaceholder: 'e.g. Mobile QR code saved in Apple Wallet, arrive 15 mins early...'
  }
};

export const RESERVATION_STATUS_META = {
  confirmed: {
    label: 'Confirmed',
    next: 'pending',
    cardClass: 'reservation-card--confirmed',
    badgeClass: 'bg-emerald-500/18 border-emerald-400/45 text-emerald-200',
    dotClass: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]',
    rgb: [52, 211, 153]
  },
  pending: {
    label: 'Pending',
    next: 'cancelled',
    cardClass: 'reservation-card--pending',
    badgeClass: 'bg-amber-500/18 border-amber-400/45 text-amber-200',
    dotClass: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]',
    rgb: [251, 191, 36]
  },
  cancelled: {
    label: 'Cancelled',
    next: 'confirmed',
    cardClass: 'reservation-card--cancelled',
    badgeClass: 'bg-rose-500/18 border-rose-400/45 text-rose-200',
    dotClass: 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.85)]',
    rgb: [251, 113, 133]
  }
};

/**
 * ============================================================================
 * BOOKI DATE/TIME FORMATTING, NORMALIZATION & RICH-TEXT NOTES SANITIZATION
 * ============================================================================
 */
const BOOKI_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const BOOKI_MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const BOOKI_MONTH_MAP = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
  may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8,
  sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12
};

export function formatBookingTime12h(timeStr) {
  const m = String(timeStr || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return '';
  let h = Number(m[1]);
  const mins = m[2];
  if (h < 0 || h > 23) return '';
  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mins} ${period}`;
}

export function formatBookingDate(dateStr) {
  const m = String(dateStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const yr = Number(m[1]);
  const mo = Number(m[2]);
  const da = Number(m[3]);
  const dt = new Date(yr, mo - 1, da);
  if (Number.isNaN(dt.getTime())) return '';
  return `${BOOKI_DAY_NAMES[dt.getDay()]}, ${BOOKI_MONTH_NAMES[dt.getMonth()]} ${dt.getDate()}`;
}

export function formatBookingDateTime(dateStr, timeStr, fallbackText = '') {
  const dPart = formatBookingDate(dateStr);
  const tPart = formatBookingTime12h(timeStr);
  if (dPart && tPart) return `${dPart} · ${tPart}`;
  if (dPart) return dPart;
  if (tPart) return tPart;
  return String(fallbackText || '').trim();
}

export function parseLegacyBookingDateTime(rawText, defaultYear = new Date().getFullYear()) {
  const text = String(rawText || '').trim();
  if (!text) return { date: '', time: '' };

  let date = '';
  let time = '';

  const isoMatch = text.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    date = `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  } else {
    const monMatch = text.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:,?\s*(\d{4}))?/i);
    if (monMatch) {
      const mo = BOOKI_MONTH_MAP[monMatch[1].toLowerCase()];
      const da = Number(monMatch[2]);
      const yr = monMatch[3] ? Number(monMatch[3]) : defaultYear;
      if (mo && da >= 1 && da <= 31) {
        date = `${yr}-${String(mo).padStart(2, '0')}-${String(da).padStart(2, '0')}`;
      }
    }
  }

  const timeMatch = text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  if (timeMatch) {
    let h = Number(timeMatch[1]);
    const mins = timeMatch[2] ? Number(timeMatch[2]) : 0;
    const mer = timeMatch[3].toUpperCase();
    if (mer === 'AM') {
      if (h === 12) h = 0;
    } else if (mer === 'PM') {
      if (h !== 12) h += 12;
    }
    if (h >= 0 && h <= 23 && mins >= 0 && mins <= 59) {
      time = `${String(h).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    }
  }

  return { date, time };
}

export function getBookingLinkLabel(res) {
  const custom = String(res?.bookingLinkLabel || '').trim();
  if (custom) return custom;

  const title = String(res?.title || '').trim();
  if (title) {
    const cleaned = title
      .split(/[·–—|(]/)[0]
      .replace(/\b(tickets?|info|reservation|booking|bundle|day\s*\+\s*night|christmas\s*nights|festival\s*of\s*lights|sunset\s*dinner)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    const chosen = cleaned || title;
    return chosen.length > 22 ? `${chosen.slice(0, 20).trim()}…` : chosen;
  }

  const url = String(res?.bookingUrl || '').trim();
  if (url) {
    try {
      const host = new URL(url).hostname.replace(/^www\./i, '').split('.')[0];
      if (host) return host.charAt(0).toUpperCase() + host.slice(1);
    } catch (err) {
      // Fallback below
    }
  }
  return 'Website';
}

export function normalizeReservationItem(raw) {
  const type = RESERVATION_TYPE_META[raw?.type] ? raw.type : 'hotel';
  const status = RESERVATION_STATUS_META[raw?.status] ? raw.status : 'pending';

  let startDate = String(raw?.startDate || '').trim();
  let startTime = String(raw?.startTime || '').trim();
  let endDate = String(raw?.endDate || '').trim();
  let endTime = String(raw?.endTime || '').trim();

  const rawCheckIn = String(raw?.checkIn || '').trim();
  const rawCheckOut = String(raw?.checkOut || '').trim();

  if (!startDate && !startTime && rawCheckIn) {
    const parsedIn = parseLegacyBookingDateTime(rawCheckIn, 2026);
    startDate = parsedIn.date;
    startTime = parsedIn.time;
  }
  if (!endDate && !endTime && rawCheckOut) {
    const parsedOut = parseLegacyBookingDateTime(rawCheckOut, 2026);
    endDate = parsedOut.date;
    endTime = parsedOut.time;
  }

  const checkIn = formatBookingDateTime(startDate, startTime, rawCheckIn);
  const checkOut = formatBookingDateTime(endDate, endTime, rawCheckOut);

  return {
    id: raw?.id || uid('res'),
    type,
    status,
    title: String(raw?.title || '').trim(),
    provider: String(raw?.provider || '').trim(),
    location: String(raw?.location || '').trim(),
    startDate,
    startTime,
    endDate,
    endTime,
    checkIn,
    checkOut,
    confirmationNumber: String(raw?.confirmationNumber || '').trim(),
    bookingUrl: String(raw?.bookingUrl || '').trim(),
    bookingLinkLabel: String(raw?.bookingLinkLabel || '').trim(),
    notes: String(raw?.notes || '').trim()
  };
}

export function plainTextToRichHtml(plainText) {
  const text = String(plainText || '');
  if (!text.trim()) return '';
  return text
    .split(/\r?\n/)
    .map((line) => (line ? `<div>${esc(line)}</div>` : '<div><br></div>'))
    .join('');
}

export function sanitizeRichNotesHtml(rawHtml) {
  const html = String(rawHtml || '').trim();
  if (!html) return '';

  const template = document.createElement('template');
  template.innerHTML = html;

  const allowedTags = new Set([
    'DIV', 'P', 'BR', 'SPAN', 'FONT', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'DEL',
    'UL', 'OL', 'LI', 'INPUT', 'LABEL', 'A', 'H1', 'H2', 'H3', 'BLOCKQUOTE'
  ]);
  const allowedStyleProps = new Set([
    'font-family', 'font-size', 'color', 'background-color', 'font-weight',
    'font-style', 'text-decoration', 'text-decoration-line'
  ]);

  const cleanNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return;
    if (node.nodeType !== Node.ELEMENT_NODE) {
      node.remove();
      return;
    }

    const tag = node.tagName.toUpperCase();
    if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'FORM'].includes(tag)) {
      node.remove();
      return;
    }

    if (!allowedTags.has(tag)) {
      const parent = node.parentNode;
      while (node.firstChild) parent.insertBefore(node.firstChild, node);
      node.remove();
      return;
    }

    Array.from(node.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on')) {
        node.removeAttribute(attr.name);
        return;
      }

      if (name === 'style') {
        const safeRules = [];
        attr.value.split(';').forEach((rule) => {
          const idx = rule.indexOf(':');
          if (idx <= 0) return;
          const prop = rule.slice(0, idx).trim().toLowerCase();
          const val = rule.slice(idx + 1).trim();
          if (allowedStyleProps.has(prop) && val && !/expression|url\s*\(|javascript:/i.test(val)) {
            safeRules.push(`${prop}: ${val}`);
          }
        });
        if (safeRules.length) node.setAttribute('style', safeRules.join('; '));
        else node.removeAttribute('style');
        return;
      }

      if (tag === 'INPUT') {
        if (!['type', 'checked', 'class', 'aria-label'].includes(name)) {
          node.removeAttribute(attr.name);
        }
        return;
      }

      if (tag === 'A') {
        if (name === 'href') {
          if (!/^https?:\/\//i.test(attr.value.trim())) node.removeAttribute('href');
          else {
            node.setAttribute('target', '_blank');
            node.setAttribute('rel', 'noopener noreferrer');
          }
        } else if (!['target', 'rel', 'class', 'style'].includes(name)) {
          node.removeAttribute(attr.name);
        }
        return;
      }

      if (tag === 'FONT') {
        if (!['face', 'size', 'color', 'style'].includes(name)) node.removeAttribute(attr.name);
        return;
      }

      if (name === 'class') {
        const safeClasses = attr.value
          .split(/\s+/)
          .filter((c) => ['rte-checklist', 'rte-check-item', 'is-checked', 'rte-checkbox', 'rte-check-text'].includes(c));
        if (safeClasses.length) node.setAttribute('class', safeClasses.join(' '));
        else node.removeAttribute('class');
        return;
      }

      if (name === 'contenteditable') {
        if (attr.value !== 'false') node.removeAttribute('contenteditable');
        return;
      }

      node.removeAttribute(attr.name);
    });

    if (tag === 'INPUT') {
      node.setAttribute('type', 'checkbox');
      node.classList.add('rte-checkbox');
    }

    Array.from(node.childNodes).forEach(cleanNode);
  };

  Array.from(template.content.childNodes).forEach(cleanNode);
  return template.innerHTML;
}

export function extractPlainTextFromRichHtml(rawHtml) {
  const html = String(rawHtml || '').trim();
  if (!html) return '';
  const container = document.createElement('div');
  container.innerHTML = html;

  const lines = [];
  const walk = (node, listContext = null) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const tag = node.tagName.toUpperCase();

    if (tag === 'BR') return '\n';

    if (tag === 'UL' && node.classList.contains('rte-checklist')) {
      Array.from(node.children).forEach((li) => {
        const chk = li.querySelector('input[type="checkbox"]');
        const txtEl = li.querySelector('.rte-check-text') || li;
        const txt = (txtEl.textContent || '').replace(/\u200B/g, '').trim();
        if (txt) lines.push(`${chk?.checked ? '[x]' : '[ ]'} ${txt}`);
      });
      return '';
    }

    if (tag === 'UL') {
      Array.from(node.children).forEach((li) => {
        const txt = (li.textContent || '').replace(/\u200B/g, '').trim();
        if (txt) lines.push(`• ${txt}`);
      });
      return '';
    }

    if (tag === 'OL') {
      let num = 1;
      Array.from(node.children).forEach((li) => {
        const txt = (li.textContent || '').replace(/\u200B/g, '').trim();
        if (txt) lines.push(`${num++}. ${txt}`);
      });
      return '';
    }

    if (['DIV', 'P', 'H1', 'H2', 'H3', 'BLOCKQUOTE', 'LI'].includes(tag)) {
      const hasNestedBlocks = Array.from(node.children).some((ch) =>
        ['DIV', 'P', 'UL', 'OL', 'H1', 'H2', 'H3'].includes(ch.tagName.toUpperCase())
      );
      if (hasNestedBlocks) {
        Array.from(node.childNodes).forEach((ch) => {
          const piece = walk(ch, listContext);
          if (piece && piece.trim()) lines.push(piece.trim());
        });
        return '';
      }
      const txt = (node.textContent || '').replace(/\u200B/g, '').trim();
      lines.push(txt);
      return '';
    }

    let acc = '';
    Array.from(node.childNodes).forEach((ch) => {
      acc += walk(ch, listContext);
    });
    return acc;
  };

  Array.from(container.childNodes).forEach((ch) => {
    const out = walk(ch);
    if (out && out.trim()) lines.push(out.trim());
  });

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function convertLegacyLinkToReservation(lk) {
  if (!lk || !String(lk.label || '').trim()) return null;
  const icon = String(lk.icon || '').toLowerCase();
  const type = icon === 'hotel'
    ? 'hotel'
    : icon === 'dining'
      ? 'restaurant'
      : 'ticket';

  return normalizeReservationItem({
    id: lk.id ? `res-mig-${lk.id}` : uid('res'),
    type,
    status: 'pending',
    title: lk.label,
    provider: 'Official Booking / Info',
    location: lk.location || '',
    checkIn: lk.hours || '',
    checkOut: '',
    confirmationNumber: '',
    bookingUrl: lk.url || '',
    bookingLinkLabel: lk.label,
    notes: lk.info || ''
  });
}

function normalizeUrlForCompare(url) {
  return String(url || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');
}

/**
 * Normalize Cloud-Loaded Booki Reservations, Legacy Links & Rich Notes
 * (Registered into plannerHooks by main.js so trip-planner.js stays lean & one-way)
 */
export function normalizeTripBookiAndNotes(rawTrip, isDefaultThanksgiving, baseTrip) {
  const normalizedReservations = Array.isArray(rawTrip?.reservations)
    ? rawTrip.reservations.map((r) => normalizeReservationItem(r)).filter((r) => r.title)
    : (isDefaultThanksgiving ? (baseTrip.reservations || []).map((r) => normalizeReservationItem(r)) : []);

  if (Array.isArray(rawTrip?.links) && rawTrip.links.length > 0) {
    const existingUrls = new Set(
      normalizedReservations.map((r) => normalizeUrlForCompare(r.bookingUrl)).filter(Boolean)
    );
    const existingTitles = new Set(
      normalizedReservations.map((r) => r.title.toLowerCase())
    );

    rawTrip.links.forEach((lk) => {
      const converted = convertLegacyLinkToReservation(lk);
      if (!converted) return;
      const normUrl = normalizeUrlForCompare(converted.bookingUrl);
      const normTitle = converted.title.toLowerCase();
      if ((normUrl && existingUrls.has(normUrl)) || existingTitles.has(normTitle)) return;
      normalizedReservations.push(converted);
      if (normUrl) existingUrls.add(normUrl);
      existingTitles.add(normTitle);
    });
  }

  const rawNotesPlain = typeof rawTrip?.notes === 'string' ? rawTrip.notes : '';
  const rawNotesHtml = typeof rawTrip?.notesHtml === 'string' ? sanitizeRichNotesHtml(rawTrip.notesHtml) : '';
  const finalNotesHtml = rawNotesHtml || (rawNotesPlain ? plainTextToRichHtml(rawNotesPlain) : '');
  const finalNotesPlain = finalNotesHtml ? extractPlainTextFromRichHtml(finalNotesHtml) : rawNotesPlain;

  return {
    reservations: normalizedReservations,
    notes: finalNotesPlain,
    notesHtml: finalNotesHtml
  };
}

/**
 * ============================================================================
 * BOOKI & PERSONAL NOTES PANEL VISIBILITY TOGGLES
 * ============================================================================
 */
export function setBookiPanelExpanded(expanded) {
  appStore.bookiPanelExpanded = Boolean(expanded);
  const wrap = document.getElementById('bookiBodyWrap');
  const iconEl = document.getElementById('toggleBookiIcon');
  const btn = document.getElementById('toggleBookiBtn');
  if (!wrap) return;

  wrap.classList.toggle('hidden', !appStore.bookiPanelExpanded);
  if (iconEl) iconEl.innerHTML = appStore.bookiPanelExpanded ? ICONS.eyeOff : ICONS.eye;
  if (btn) {
    const labelText = appStore.bookiPanelExpanded ? 'Hide Booki' : 'Show Booki';
    btn.setAttribute('aria-expanded', String(appStore.bookiPanelExpanded));
    btn.setAttribute('aria-label', labelText);
    btn.title = labelText;
    btn.className = appStore.bookiPanelExpanded
      ? 'w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white flex items-center justify-center transition-all hover:scale-[1.03] active:scale-95 cursor-pointer shrink-0'
      : 'w-9 h-9 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 hover:text-white flex items-center justify-center transition-all hover:scale-[1.03] active:scale-95 cursor-pointer shrink-0';
  }
}

export function setNotesPanelExpanded(expanded) {
  appStore.notesPanelExpanded = Boolean(expanded);
  const wrap = document.getElementById('notesBodyWrap');
  const label = document.getElementById('toggleNotesLabel');
  const chev = document.getElementById('toggleNotesChevron');
  const btn = document.getElementById('toggleNotesBtn');
  if (!wrap) return;

  wrap.classList.toggle('hidden', !appStore.notesPanelExpanded);
  if (!appStore.notesPanelExpanded) {
    document.getElementById('rteTextColorPopover')?.classList.add('hidden');
    document.getElementById('rteBgColorPopover')?.classList.add('hidden');
  }
  if (label) label.textContent = appStore.notesPanelExpanded ? 'Hide' : 'Show';
  if (chev) chev.classList.toggle('rotate-180', appStore.notesPanelExpanded);
  if (btn) {
    btn.setAttribute('aria-expanded', String(appStore.notesPanelExpanded));
    btn.title = appStore.notesPanelExpanded
      ? 'Hide Personal Trip Notes & Quick Reminders'
      : 'Show Personal Trip Notes & Quick Reminders';
  }
}

/**
 * ============================================================================
 * BOOKI CARDS RENDERER WITH DRAG & DROP REORDERING
 * ============================================================================
 */
let activeReservationDragId = null;

function clearReservationDragVisuals() {
  document.querySelectorAll('[data-drag-res]').forEach((el) => {
    el.classList.remove('is-dragging', 'is-drop-before', 'is-drop-after');
  });
}

export function renderReservations() {
  const state = appStore.state;
  const list = Array.isArray(state.reservations) ? state.reservations : [];
  const summaryEl = document.getElementById('vaultStatusSummary');
  const catFiltersEl = document.getElementById('vaultCategoryFilters');
  const statusFiltersEl = document.getElementById('vaultStatusFilters');
  const container = document.getElementById('reservationsContainer');

  if (!container) return;

  const countsByStatus = { confirmed: 0, pending: 0, cancelled: 0 };
  const countsByType = { hotel: 0, flight: 0, car: 0, restaurant: 0, ticket: 0 };

  list.forEach((item) => {
    const s = RESERVATION_STATUS_META[item.status] ? item.status : 'pending';
    const t = RESERVATION_TYPE_META[item.type] ? item.type : 'hotel';
    countsByStatus[s]++;
    countsByType[t]++;
  });

  // 1. Live Status Counters in Header (Click to Toggle Status Filter)
  if (summaryEl) {
    if (list.length === 0) {
      summaryEl.innerHTML = `
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/8 border border-white/12 text-white/55">
          0 Bookings
        </span>
      `;
    } else {
      summaryEl.innerHTML = Object.entries(RESERVATION_STATUS_META).map(([key, meta]) => `
        <button
          type="button"
          data-vault-quick-status="${key}"
          title="Toggle ${esc(meta.label)} filter"
          class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-bold transition-all cursor-pointer tabular-nums ${meta.badgeClass} ${
            appStore.vaultStatusFilter === key
              ? 'ring-1 ring-white/50 shadow-sm'
              : countsByStatus[key] === 0
                ? 'opacity-45'
                : 'hover:brightness-110'
          }"
        >
          <span class="w-1.5 h-1.5 rounded-full ${meta.dotClass}"></span>
          <span>${countsByStatus[key]} ${esc(meta.label)}</span>
        </button>
      `).join('');

      summaryEl.querySelectorAll('[data-vault-quick-status]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = btn.dataset.vaultQuickStatus;
          appStore.vaultStatusFilter = appStore.vaultStatusFilter === picked ? 'all' : picked;
          renderReservations();
        });
      });
    }
  }

  // 2. Category Filter Pills
  if (catFiltersEl) {
    const activeType = appStore.vaultTypeFilter || 'all';
    const allBtnHtml = `
      <button
        type="button"
        data-vault-type="all"
        class="vault-filter-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold cursor-pointer ${
          activeType === 'all'
            ? 'bg-white/20 border-white/40 text-white shadow-sm'
            : 'bg-black/30 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
        }"
      >
        <span>All</span>
        <span class="text-[10px] opacity-75 tabular-nums">${list.length}</span>
      </button>
    `;

    const typeBtnsHtml = Object.entries(RESERVATION_TYPE_META).map(([key, meta]) => {
      const active = activeType === key;
      const count = countsByType[key] || 0;
      return `
        <button
          type="button"
          data-vault-type="${key}"
          class="vault-filter-pill inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer ${
            active
              ? `${meta.style} ring-1 ring-white/40 shadow-sm`
              : 'bg-black/30 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
          }"
        >
          <span class="w-3.5 h-3.5 flex items-center justify-center shrink-0">${ICONS[meta.icon]}</span>
          <span>${esc(meta.shortLabel)}</span>
          ${count > 0 ? `<span class="text-[10px] opacity-80 tabular-nums">${count}</span>` : ''}
        </button>
      `;
    }).join('');

    catFiltersEl.innerHTML = allBtnHtml + typeBtnsHtml;
    catFiltersEl.querySelectorAll('[data-vault-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appStore.vaultTypeFilter = btn.dataset.vaultType;
        renderReservations();
      });
    });
  }

  // 3. Status Filter Pills
  if (statusFiltersEl) {
    const activeStatus = appStore.vaultStatusFilter || 'all';
    const statusPills = Object.entries(RESERVATION_STATUS_META).map(([k, m]) => ({
      key: k,
      label: m.label,
      dot: m.dotClass,
      activeClass: `${m.badgeClass} ring-1 ring-white/40 shadow-sm`
    }));

    statusFiltersEl.innerHTML = statusPills.map((sp) => {
      const active = activeStatus === sp.key;
      return `
        <button
          type="button"
          data-vault-status="${sp.key}"
          title="${active ? 'Click again to show all statuses' : `Filter by ${esc(sp.label)}`}"
          class="vault-filter-pill inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer ${
            active
              ? sp.activeClass
              : 'bg-black/30 border-white/10 text-white/55 hover:bg-white/10 hover:text-white'
          }"
        >
          <span class="w-1.5 h-1.5 rounded-full ${sp.dot}"></span>
          <span>${esc(sp.label)}</span>
        </button>
      `;
    }).join('');

    statusFiltersEl.querySelectorAll('[data-vault-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.vaultStatus;
        appStore.vaultStatusFilter = appStore.vaultStatusFilter === picked ? 'all' : picked;
        renderReservations();
      });
    });
  }

  // 4. Filter & Render Draggable Booking Cards
  const filtered = list.filter((item) => {
    const matchType = appStore.vaultTypeFilter === 'all' || item.type === appStore.vaultTypeFilter;
    const matchStatus = appStore.vaultStatusFilter === 'all' || item.status === appStore.vaultStatusFilter;
    return matchType && matchStatus;
  });

  if (list.length === 0) {
    container.innerHTML = `
      <div class="col-span-full rounded-2xl border border-dashed border-white/15 bg-black/25 p-6 sm:p-8 text-center space-y-3">
        <div class="mx-auto w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500/20 to-sky-500/20 border border-white/15 flex items-center justify-center">
          ${ICONS.booki}
        </div>
        <div class="space-y-1">
          <div class="text-sm font-semibold text-white">No Bookings Added Yet</div>
          <p class="text-xs text-white/55 max-w-md mx-auto">Add stays, flights, rental cars, dining reservations, attraction tickets, confirmation numbers, and official links.</p>
        </div>
        <button type="button" data-vault-empty-add="1" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-orange-500/90 to-sky-500/90 hover:from-orange-400 hover:to-sky-400 text-white shadow-md transition-all cursor-pointer">
          ${ICONS.plus}
          <span>Add Your First Booking</span>
        </button>
      </div>
    `;
    container.querySelector('[data-vault-empty-add]')?.addEventListener('click', () => {
      openReservationModal(null, null);
    });
    return;
  }

  if (filtered.length === 0) {
    const activeCatMeta = RESERVATION_TYPE_META[appStore.vaultTypeFilter];
    container.innerHTML = `
      <div class="col-span-full rounded-2xl border border-dashed border-white/15 bg-black/25 p-5 text-center space-y-3">
        <p class="text-xs sm:text-sm text-white/65">No bookings match your active filter.</p>
        <div class="flex flex-wrap items-center justify-center gap-2">
          <button type="button" data-vault-reset-filter="1" class="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/12 hover:bg-white/22 border border-white/15 text-white cursor-pointer">
            Show All Bookings
          </button>
          ${activeCatMeta ? `
            <button type="button" data-vault-add-filtered="${esc(appStore.vaultTypeFilter)}" class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-orange-500/85 to-sky-500/85 hover:from-orange-400 hover:to-sky-400 text-white cursor-pointer">
              ${ICONS.plus}
              <span>Add ${esc(activeCatMeta.shortLabel)}</span>
            </button>
          ` : ''}
        </div>
      </div>
    `;
    container.querySelector('[data-vault-reset-filter]')?.addEventListener('click', () => {
      appStore.vaultTypeFilter = 'all';
      appStore.vaultStatusFilter = 'all';
      renderReservations();
    });
    container.querySelector('[data-vault-add-filtered]')?.addEventListener('click', (e) => {
      openReservationModal(null, e.currentTarget.dataset.vaultAddFiltered);
    });
    return;
  }

  container.innerHTML = filtered.map((res, idx) => {
    const typeMeta = RESERVATION_TYPE_META[res.type] || RESERVATION_TYPE_META.hotel;
    const statusMeta = RESERVATION_STATUS_META[res.status] || RESERVATION_STATUS_META.pending;
    const isCancelled = res.status === 'cancelled';
    const isJustMoved = appStore.justMovedReservationId === res.id;
    const mapUrl = res.location ? getStopMapUrl(res.location) : '';
    const displayStart = formatBookingDateTime(res.startDate, res.startTime, res.checkIn);
    const displayEnd = formatBookingDateTime(res.endDate, res.endTime, res.checkOut);
    const hasTimes = Boolean(displayStart || displayEnd);
    const linkTitle = getBookingLinkLabel(res);

    return `
      <article
        draggable="true"
        data-drag-res="1"
        data-res-id="${esc(res.id)}"
        class="reservation-card ${statusMeta.cardClass} group/res rounded-2xl border p-4 flex flex-col justify-between gap-3 ${isJustMoved ? 'just-moved' : 'animate-fadeUp'}"
        ${isJustMoved ? '' : `style="animation-delay: ${Math.min(idx * 45, 220)}ms;"`}
      >
        <div class="reservation-card-accent ${typeMeta.accent}"></div>

        <div class="space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-start gap-2 min-w-0 flex-1">
              <span title="Drag to rearrange Booki cards" class="drag-handle p-1 -ml-1.5 mt-1 rounded-lg text-white/30 hover:text-sky-300 hover:bg-white/10 transition-colors shrink-0">
                ${ICONS.grip}
              </span>
              <span title="${esc(typeMeta.label)}" class="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 shadow-md ${typeMeta.style}">
                ${ICONS[typeMeta.icon]}
              </span>
              <div class="min-w-0 flex-1">
                <div class="text-[10px] font-bold uppercase tracking-widest text-white/55">${esc(typeMeta.label)}</div>
                <h4 class="text-sm font-bold leading-snug break-words mt-0.5 ${isCancelled ? 'line-through text-white/55' : 'text-white'}">
                  ${esc(res.title)}
                </h4>
                ${res.provider ? `<div class="text-[11px] text-white/60 truncate mt-0.5">${esc(res.provider)}</div>` : ''}
              </div>
            </div>

            <button
              type="button"
              data-cycle-res="${esc(res.id)}"
              title="Click to switch status (Confirmed → Pending → Cancelled)"
              class="reservation-status-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold shrink-0 cursor-pointer ${statusMeta.badgeClass}"
            >
              <span class="w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}"></span>
              <span>${esc(statusMeta.label)}</span>
            </button>
          </div>

          ${hasTimes ? `
            <div class="grid ${displayStart && displayEnd ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
              ${displayStart ? `
                <div class="rounded-xl bg-black/35 border border-white/10 px-2.5 py-2 min-w-0">
                  <div class="text-[9px] font-bold uppercase tracking-wider text-sky-300/85">${esc(typeMeta.startLabel)}</div>
                  <div class="text-[11px] font-semibold text-white/95 mt-0.5 break-words tabular-nums">${esc(displayStart)}</div>
                </div>
              ` : ''}
              ${displayEnd ? `
                <div class="rounded-xl bg-black/35 border border-white/10 px-2.5 py-2 min-w-0">
                  <div class="text-[9px] font-bold uppercase tracking-wider text-orange-300/85">${esc(typeMeta.endLabel)}</div>
                  <div class="text-[11px] font-semibold text-white/95 mt-0.5 break-words tabular-nums">${esc(displayEnd)}</div>
                </div>
              ` : ''}
            </div>
          ` : ''}

          ${res.location ? `
            <div class="flex items-center gap-1.5 text-[11px] text-white/75 min-w-0">
              <span class="text-sky-300/85 shrink-0">${ICONS.pin}</span>
              ${mapUrl ? `
                <a href="${esc(mapUrl)}" target="_blank" rel="noopener noreferrer" class="truncate hover:text-sky-300 transition-colors underline decoration-white/20 hover:decoration-sky-300">
                  ${esc(getStopLocationLabel(res.location))}
                </a>
              ` : `<span class="truncate">${esc(res.location)}</span>`}
            </div>
          ` : ''}

          ${res.notes ? `
            <p class="text-[11px] text-white/65 leading-relaxed bg-black/25 border border-white/8 rounded-xl px-2.5 py-2 break-words">
              ${esc(res.notes)}
            </p>
          ` : ''}
        </div>

        <div class="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5 min-w-0">
            ${res.confirmationNumber ? `
              <button
                type="button"
                data-copy-code="${esc(res.confirmationNumber)}"
                title="Click to copy confirmation number"
                class="reservation-code-chip inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/28 border border-sky-400/35 text-[11px] font-bold text-sky-100 cursor-pointer max-w-full"
              >
                <span class="text-sky-300 shrink-0">${ICONS.hash}</span>
                <span class="truncate">${esc(res.confirmationNumber)}</span>
                <span class="opacity-65 shrink-0">${ICONS.copy}</span>
              </button>
            ` : `
              <button
                type="button"
                data-edit-res="${esc(res.id)}"
                class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.05] hover:bg-white/12 border border-dashed border-white/15 text-[10px] font-medium text-white/45 hover:text-white/80 transition-colors cursor-pointer"
              >+ Add Conf. #</button>
            `}

            ${res.bookingUrl ? `
              <a
                href="${esc(res.bookingUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                title="Open ${esc(linkTitle)}"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-orange-500/25 border border-white/15 hover:border-orange-400/40 text-[11px] font-semibold text-white/95 hover:text-white transition-all max-w-[170px]"
              >
                <span class="truncate">${esc(linkTitle)}</span>
                <span class="opacity-75 shrink-0">${ICONS.link}</span>
              </a>
            ` : ''}
          </div>

          <div class="flex items-center gap-0.5 shrink-0 opacity-100 sm:opacity-0 sm:group-hover/res:opacity-100 transition-opacity duration-200">
            <button type="button" data-edit-res="${esc(res.id)}" title="Edit Booking" class="p-1.5 rounded-lg text-white/55 hover:text-sky-300 hover:bg-sky-400/15 cursor-pointer">${ICONS.edit}</button>
            <button type="button" data-del-res="${esc(res.id)}" title="Delete Booking" class="p-1.5 rounded-lg text-white/45 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer">${ICONS.trash}</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  container.querySelectorAll('[data-cycle-res]').forEach((btn) => {
    btn.addEventListener('click', () => cycleReservationStatus(btn.dataset.cycleRes));
  });

  container.querySelectorAll('[data-copy-code]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.copyCode;
      copyTextToClipboard(code, `Copied confirmation # ${code}`);
    });
  });

  container.querySelectorAll('[data-edit-res]').forEach((btn) => {
    btn.addEventListener('click', () => openReservationModal(btn.dataset.editRes));
  });

  container.querySelectorAll('[data-del-res]').forEach((btn) => {
    btn.addEventListener('click', () => deleteReservation(btn.dataset.delRes));
  });

  // Bind Drag & Drop Reordering Across Booki Cards
  container.querySelectorAll('[data-drag-res]').forEach((card) => {
    card.addEventListener('dragstart', (e) => {
      if (e.target.closest('button, a, input, select, textarea')) {
        e.preventDefault();
        return;
      }
      activeReservationDragId = card.dataset.resId;
      e.dataTransfer.effectAllowed = 'move';
      try {
        e.dataTransfer.setData('text/plain', activeReservationDragId);
      } catch (err) {
        // Ignore dataTransfer restriction
      }
      card.classList.add('is-dragging');
    });

    card.addEventListener('dragend', () => {
      activeReservationDragId = null;
      clearReservationDragVisuals();
    });

    card.addEventListener('dragover', (e) => {
      if (!activeReservationDragId || activeReservationDragId === card.dataset.resId) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';

      const rect = card.getBoundingClientRect();
      const isMultiCol = window.innerWidth >= 768;
      const dropAfter = isMultiCol
        ? e.clientX > rect.left + rect.width / 2
        : e.clientY > rect.top + rect.height / 2;

      card.classList.toggle('is-drop-after', dropAfter);
      card.classList.toggle('is-drop-before', !dropAfter);
    });

    card.addEventListener('dragleave', (e) => {
      if (!card.contains(e.relatedTarget)) {
        card.classList.remove('is-drop-before', 'is-drop-after');
      }
    });

    card.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!activeReservationDragId) return;

      const draggedId = activeReservationDragId;
      const targetId = card.dataset.resId;
      const rect = card.getBoundingClientRect();
      const isMultiCol = window.innerWidth >= 768;
      const dropAfter = isMultiCol
        ? e.clientX > rect.left + rect.width / 2
        : e.clientY > rect.top + rect.height / 2;

      activeReservationDragId = null;
      clearReservationDragVisuals();

      if (draggedId === targetId) return;
      handleDragReorderReservation(draggedId, targetId, dropAfter);
    });
  });
}

/**
 * ============================================================================
 * BOOKI ADD / EDIT RESERVATION MODAL & CARD MUTATIONS
 * ============================================================================
 */
export function openReservationModal(reservationId = null, preselectedType = null) {
  const state = appStore.state;
  if (!Array.isArray(state.reservations)) state.reservations = [];
  const existing = reservationId ? state.reservations.find((r) => r.id === reservationId) : null;

  let selectedType = (existing?.type && RESERVATION_TYPE_META[existing.type])
    ? existing.type
    : (preselectedType && RESERVATION_TYPE_META[preselectedType] ? preselectedType : 'hotel');
  let selectedStatus = (existing?.status && RESERVATION_STATUS_META[existing.status])
    ? existing.status
    : 'confirmed';

  const parsedStart = (!existing?.startDate && !existing?.startTime && existing?.checkIn)
    ? parseLegacyBookingDateTime(existing.checkIn, 2026)
    : { date: existing?.startDate || '', time: existing?.startTime || '' };
  const parsedEnd = (!existing?.endDate && !existing?.endTime && existing?.checkOut)
    ? parseLegacyBookingDateTime(existing.checkOut, 2026)
    : { date: existing?.endDate || '', time: existing?.endTime || '' };

  const initStartDate = parsedStart.date;
  const initStartTime = parsedStart.time;
  const initEndDate = parsedEnd.date;
  const initEndTime = parsedEnd.time;

  const initStartFormatted = formatBookingDateTime(initStartDate, initStartTime, existing?.checkIn || '');
  const initEndFormatted = formatBookingDateTime(initEndDate, initEndTime, existing?.checkOut || '');

  const typeMeta = RESERVATION_TYPE_META[selectedType];
  const statusMeta = RESERVATION_STATUS_META[selectedStatus];
  const inp = 'w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition-all';
  const pickerInp = 'booki-picker-input w-full rounded-xl border border-white/15 bg-black/50 px-2.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition-all tabular-nums';

  const typeButtonsHtml = Object.entries(RESERVATION_TYPE_META).map(([key, meta]) => `
    <button
      type="button"
      data-res-type="${key}"
      class="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
        selectedType === key
          ? `${meta.style} ring-1 ring-white/50 shadow-md scale-[1.02]`
          : 'bg-black/35 border-white/10 text-white/65 hover:bg-white/10 hover:text-white'
      }"
    >
      <span class="shrink-0">${ICONS[meta.icon]}</span>
      <span class="truncate">${esc(meta.shortLabel)}</span>
    </button>
  `).join('');

  const statusButtonsHtml = Object.entries(RESERVATION_STATUS_META).map(([key, meta]) => `
    <button
      type="button"
      data-res-status="${key}"
      class="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
        selectedStatus === key
          ? `${meta.badgeClass} ring-1 ring-white/45 shadow-md scale-[1.02]`
          : 'bg-black/35 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
      }"
    >
      <span class="w-2 h-2 rounded-full ${meta.dotClass}"></span>
      <span>${esc(meta.label)}</span>
    </button>
  `).join('');

  openModal({
    title: existing ? 'Edit Booking / Reservation' : 'Add Booking / Reservation',
    bodyHtml: `
      <div class="space-y-4">
        <div class="rounded-2xl bg-black/35 border border-white/15 px-3.5 py-3 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <span id="rPreviewIcon" class="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${typeMeta.style}">
              ${ICONS[typeMeta.icon]}
            </span>
            <div class="min-w-0">
              <div id="rPreviewType" class="text-[10px] font-bold uppercase tracking-widest text-sky-300">${esc(typeMeta.label)}</div>
              <div id="rPreviewTitle" class="text-sm font-semibold text-white truncate">${esc(existing?.title || 'New Reservation')}</div>
            </div>
          </div>
          <span id="rPreviewStatus" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold shrink-0 ${statusMeta.badgeClass}">
            <span class="w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}"></span>
            <span>${esc(statusMeta.label)}</span>
          </span>
        </div>

        <div>
          <label class="block text-xs font-semibold text-white/65 mb-1.5">Booking Category</label>
          <div id="rTypeGrid" class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">${typeButtonsHtml}</div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-white/65 mb-1.5">Reservation Status</label>
          <div id="rStatusGrid" class="grid grid-cols-3 gap-2">${statusButtonsHtml}</div>
        </div>

        <div class="space-y-3">
          <div>
            <label class="block text-xs font-semibold text-white/65 mb-1">Booking Title / Name</label>
            <input id="rTitle" placeholder="${esc(typeMeta.titlePlaceholder)}" class="${inp}" value="${esc(existing?.title || '')}" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-xs font-semibold text-white/65 mb-1">Provider / Details <span class="text-white/40 font-normal">(Optional)</span></label>
              <input id="rProvider" placeholder="${esc(typeMeta.providerPlaceholder)}" class="${inp}" value="${esc(existing?.provider || '')}" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-white/65 mb-1">Location / Address <span class="text-white/40 font-normal">(Optional)</span></label>
              <input id="rLocation" placeholder="${esc(typeMeta.locationPlaceholder)}" class="${inp}" value="${esc(existing?.location || '')}" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div class="rounded-2xl border border-sky-400/25 bg-sky-500/[0.06] p-3 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span id="rStartLabel" class="text-[11px] font-bold uppercase tracking-wider text-sky-300">${esc(typeMeta.startLabel)}</span>
                <button id="rClearStartBtn" type="button" class="text-[10px] font-medium text-white/45 hover:text-white cursor-pointer">Clear</button>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                <div>
                  <label for="rStartDate" class="block text-[10px] text-white/50 mb-0.5">Date</label>
                  <input id="rStartDate" type="date" class="${pickerInp} border-sky-400/25" value="${esc(initStartDate)}" />
                </div>
                <div>
                  <label for="rStartTime" class="block text-[10px] text-white/50 mb-0.5">Time</label>
                  <input id="rStartTime" type="time" class="${pickerInp} border-sky-400/25" value="${esc(initStartTime)}" />
                </div>
              </div>
              <div id="rStartPreview" class="text-[11px] font-semibold tabular-nums truncate ${initStartFormatted ? 'text-sky-100' : 'text-white/40'}">
                ${esc(initStartFormatted || 'Select calendar date & time')}
              </div>
            </div>

            <div class="rounded-2xl border border-orange-400/25 bg-orange-500/[0.06] p-3 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span id="rEndLabel" class="text-[11px] font-bold uppercase tracking-wider text-orange-300">${esc(typeMeta.endLabel)}</span>
                <button id="rClearEndBtn" type="button" class="text-[10px] font-medium text-white/45 hover:text-white cursor-pointer">Clear</button>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                <div>
                  <label for="rEndDate" class="block text-[10px] text-white/50 mb-0.5">Date</label>
                  <input id="rEndDate" type="date" class="${pickerInp} border-orange-400/25" value="${esc(initEndDate)}" />
                </div>
                <div>
                  <label for="rEndTime" class="block text-[10px] text-white/50 mb-0.5">Time</label>
                  <input id="rEndTime" type="time" class="${pickerInp} border-orange-400/25" value="${esc(initEndTime)}" />
                </div>
              </div>
              <div id="rEndPreview" class="text-[11px] font-semibold tabular-nums truncate ${initEndFormatted ? 'text-orange-100' : 'text-white/40'}">
                ${esc(initEndFormatted || 'Optional end date & time')}
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-white/65 mb-1">Confirmation Number</label>
            <input id="rCode" placeholder="${esc(typeMeta.codePlaceholder)}" class="${inp} font-mono tracking-wider uppercase" value="${esc(existing?.confirmationNumber || '')}" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-xs font-semibold text-white/65 mb-1">Link Title <span class="text-white/40 font-normal">(Shown on card)</span></label>
              <input id="rLinkLabel" placeholder="${esc(typeMeta.linkLabelPlaceholder)}" class="${inp}" value="${esc(existing?.bookingLinkLabel || '')}" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-white/65 mb-1">Booking / Official URL</label>
              <input id="rUrl" type="url" placeholder="https://..." class="${inp}" value="${esc(existing?.bookingUrl || '')}" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-white/65 mb-1">Notes / Check-in Instructions</label>
            <textarea id="rNotes" rows="2" placeholder="${esc(typeMeta.notePlaceholder)}" class="${inp}">${esc(existing?.notes || '')}</textarea>
          </div>
        </div>
      </div>
    `,
    footerButtons: [
      { label: 'Cancel', onClick: closeModal },
      {
        label: existing ? 'Save Booking' : 'Add Booking',
        variant: 'primary',
        onClick: () => {
          const title = document.getElementById('rTitle').value.trim();
          if (!title) return showToast('Please enter a booking title', 'error');

          let bookingUrl = document.getElementById('rUrl').value.trim();
          if (bookingUrl && !/^https?:\/\//i.test(bookingUrl)) {
            bookingUrl = 'https://' + bookingUrl;
          }

          const startDate = document.getElementById('rStartDate').value.trim();
          const startTime = document.getElementById('rStartTime').value.trim();
          const endDate = document.getElementById('rEndDate').value.trim();
          const endTime = document.getElementById('rEndTime').value.trim();

          const payload = normalizeReservationItem({
            id: existing ? existing.id : uid('res'),
            type: selectedType,
            status: selectedStatus,
            title,
            provider: document.getElementById('rProvider').value.trim(),
            location: document.getElementById('rLocation').value.trim(),
            startDate,
            startTime,
            endDate,
            endTime,
            checkIn: formatBookingDateTime(startDate, startTime, ''),
            checkOut: formatBookingDateTime(endDate, endTime, ''),
            confirmationNumber: document.getElementById('rCode').value.trim(),
            bookingUrl,
            bookingLinkLabel: document.getElementById('rLinkLabel').value.trim(),
            notes: document.getElementById('rNotes').value.trim()
          });

          if (existing) {
            Object.assign(existing, payload);
            showToast('Booking updated');
          } else {
            state.reservations.push(payload);
            if (appStore.vaultTypeFilter !== 'all' && appStore.vaultTypeFilter !== payload.type) {
              appStore.vaultTypeFilter = 'all';
            }
            if (appStore.vaultStatusFilter !== 'all' && appStore.vaultStatusFilter !== payload.status) {
              appStore.vaultStatusFilter = 'all';
            }
            showToast(`Added "${payload.title}" to Booki`);
          }

          closeModal();
          renderReservations();
          scheduleCloudSave();
        }
      }
    ]
  });

  const titleEl = document.getElementById('rTitle');
  const providerEl = document.getElementById('rProvider');
  const locationEl = document.getElementById('rLocation');
  const startLabelEl = document.getElementById('rStartLabel');
  const endLabelEl = document.getElementById('rEndLabel');
  const startDateEl = document.getElementById('rStartDate');
  const startTimeEl = document.getElementById('rStartTime');
  const endDateEl = document.getElementById('rEndDate');
  const endTimeEl = document.getElementById('rEndTime');
  const startPreviewEl = document.getElementById('rStartPreview');
  const endPreviewEl = document.getElementById('rEndPreview');
  const codeEl = document.getElementById('rCode');
  const linkLabelEl = document.getElementById('rLinkLabel');
  const notesEl = document.getElementById('rNotes');
  const previewIconEl = document.getElementById('rPreviewIcon');
  const previewTypeEl = document.getElementById('rPreviewType');
  const previewTitleEl = document.getElementById('rPreviewTitle');
  const previewStatusEl = document.getElementById('rPreviewStatus');

  function syncDateTimePreviews() {
    const startStr = formatBookingDateTime(startDateEl?.value, startTimeEl?.value, '');
    const endStr = formatBookingDateTime(endDateEl?.value, endTimeEl?.value, '');

    if (startPreviewEl) {
      startPreviewEl.textContent = startStr || 'Select calendar date & time';
      startPreviewEl.className = `text-[11px] font-semibold tabular-nums truncate ${startStr ? 'text-sky-100' : 'text-white/40'}`;
    }
    if (endPreviewEl) {
      endPreviewEl.textContent = endStr || 'Optional end date & time';
      endPreviewEl.className = `text-[11px] font-semibold tabular-nums truncate ${endStr ? 'text-orange-100' : 'text-white/40'}`;
    }
  }

  function syncReservationModalUI() {
    const tMeta = RESERVATION_TYPE_META[selectedType] || RESERVATION_TYPE_META.hotel;
    const sMeta = RESERVATION_STATUS_META[selectedStatus] || RESERVATION_STATUS_META.confirmed;

    if (previewIconEl) {
      previewIconEl.className = `w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${tMeta.style}`;
      previewIconEl.innerHTML = ICONS[tMeta.icon];
    }
    if (previewTypeEl) previewTypeEl.textContent = tMeta.label;
    if (previewTitleEl) previewTitleEl.textContent = titleEl?.value.trim() || `New ${tMeta.label}`;
    if (previewStatusEl) {
      previewStatusEl.className = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold shrink-0 ${sMeta.badgeClass}`;
      previewStatusEl.innerHTML = `<span class="w-1.5 h-1.5 rounded-full ${sMeta.dotClass}"></span><span>${esc(sMeta.label)}</span>`;
    }

    if (titleEl) titleEl.placeholder = tMeta.titlePlaceholder;
    if (providerEl) providerEl.placeholder = tMeta.providerPlaceholder;
    if (locationEl) locationEl.placeholder = tMeta.locationPlaceholder;
    if (startLabelEl) startLabelEl.textContent = tMeta.startLabel;
    if (endLabelEl) endLabelEl.textContent = tMeta.endLabel;
    if (codeEl) codeEl.placeholder = tMeta.codePlaceholder;
    if (linkLabelEl) linkLabelEl.placeholder = tMeta.linkLabelPlaceholder;
    if (notesEl) notesEl.placeholder = tMeta.notePlaceholder;

    document.querySelectorAll('[data-res-type]').forEach((btn) => {
      const k = btn.dataset.resType;
      const m = RESERVATION_TYPE_META[k];
      const active = k === selectedType;
      btn.className = `flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
        active
          ? `${m.style} ring-1 ring-white/50 shadow-md scale-[1.02]`
          : 'bg-black/35 border-white/10 text-white/65 hover:bg-white/10 hover:text-white'
      }`;
    });

    document.querySelectorAll('[data-res-status]').forEach((btn) => {
      const k = btn.dataset.resStatus;
      const m = RESERVATION_STATUS_META[k];
      const active = k === selectedStatus;
      btn.className = `flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
        active
          ? `${m.badgeClass} ring-1 ring-white/45 shadow-md scale-[1.02]`
          : 'bg-black/35 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
      }`;
    });
  }

  document.querySelectorAll('[data-res-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedType = btn.dataset.resType;
      syncReservationModalUI();
    });
  });

  document.querySelectorAll('[data-res-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedStatus = btn.dataset.resStatus;
      syncReservationModalUI();
    });
  });

  startDateEl?.addEventListener('change', () => {
    if (endDateEl && startDateEl.value && !endDateEl.value && ['restaurant', 'ticket', 'flight'].includes(selectedType)) {
      endDateEl.value = startDateEl.value;
    }
    syncDateTimePreviews();
  });
  startTimeEl?.addEventListener('change', syncDateTimePreviews);
  endDateEl?.addEventListener('change', syncDateTimePreviews);
  endTimeEl?.addEventListener('change', syncDateTimePreviews);

  document.getElementById('rClearStartBtn')?.addEventListener('click', () => {
    if (startDateEl) startDateEl.value = '';
    if (startTimeEl) startTimeEl.value = '';
    syncDateTimePreviews();
  });

  document.getElementById('rClearEndBtn')?.addEventListener('click', () => {
    if (endDateEl) endDateEl.value = '';
    if (endTimeEl) endTimeEl.value = '';
    syncDateTimePreviews();
  });

  titleEl?.addEventListener('input', () => {
    if (previewTitleEl) {
      const tMeta = RESERVATION_TYPE_META[selectedType] || RESERVATION_TYPE_META.hotel;
      previewTitleEl.textContent = titleEl.value.trim() || `New ${tMeta.label}`;
    }
  });

  setTimeout(() => {
    if (!existing && titleEl) titleEl.focus();
  }, 100);
}

export function cycleReservationStatus(reservationId) {
  const list = appStore.state.reservations || [];
  const target = list.find((r) => r.id === reservationId);
  if (!target) return;

  const currMeta = RESERVATION_STATUS_META[target.status] || RESERVATION_STATUS_META.pending;
  const nextStatus = currMeta.next || 'confirmed';
  const nextMeta = RESERVATION_STATUS_META[nextStatus] || RESERVATION_STATUS_META.confirmed;

  target.status = nextStatus;
  renderReservations();
  scheduleCloudSave();
  showToast(`"${target.title}" marked ${nextMeta.label}`);
}

let reservationMoveTimer = null;
export function handleDragReorderReservation(draggedId, targetId, dropAfter = false) {
  const list = appStore.state.reservations;
  if (!Array.isArray(list) || !draggedId || !targetId || draggedId === targetId) return;

  const fromIdx = list.findIndex((r) => r.id === draggedId);
  if (fromIdx < 0) return;

  const [moved] = list.splice(fromIdx, 1);
  const targetIdx = list.findIndex((r) => r.id === targetId);
  if (targetIdx < 0) {
    list.splice(fromIdx, 0, moved);
    return;
  }

  const insertIdx = dropAfter ? targetIdx + 1 : targetIdx;
  list.splice(insertIdx, 0, moved);

  if (insertIdx === fromIdx) return;

  appStore.justMovedReservationId = draggedId;
  clearTimeout(reservationMoveTimer);
  reservationMoveTimer = setTimeout(() => {
    if (appStore.justMovedReservationId === draggedId) {
      appStore.justMovedReservationId = null;
    }
  }, 900);

  renderReservations();
  scheduleCloudSave();
  showToast('Booking order updated');
}

export function deleteReservation(reservationId) {
  const state = appStore.state;
  const target = (state.reservations || []).find((r) => r.id === reservationId);
  if (!target) return;

  openConfirmDeleteModal({
    title: 'Delete Reservation',
    itemName: target.title,
    detail: 'Do you want to remove this booking and its confirmation details from Booki?',
    confirmLabel: 'Yes, Remove Booking',
    onConfirm: () => {
      state.reservations = (state.reservations || []).filter((r) => r.id !== target.id);
      renderReservations();
      scheduleCloudSave();
      showToast('Booking removed');
    }
  });
}

/**
 * ============================================================================
 * NOTION / WORD-STYLE RICH-TEXT PERSONAL NOTES EDITOR ENGINE
 * ============================================================================
 */
const RTE_TEXT_SWATCHES = [
  { color: '#f8fafc', label: 'White' },
  { color: '#cbd5e1', label: 'Soft Gray' },
  { color: '#7dd3fc', label: 'Sky Blue' },
  { color: '#6ee7b7', label: 'Emerald' },
  { color: '#fcd34d', label: 'Amber' },
  { color: '#fdba74', label: 'Orange' },
  { color: '#fda4af', label: 'Rose' },
  { color: '#c4b5fd', label: 'Violet' },
  { color: '#67e8f9', label: 'Cyan' },
  { color: '#bef264', label: 'Lime' },
  { color: '#f9a8d4', label: 'Pink' },
  { color: '#f87171', label: 'Coral Red' }
];

const RTE_HIGHLIGHT_SWATCHES = [
  { color: 'rgba(245, 158, 11, 0.34)', preview: '#f59e0b', label: 'Amber Glow' },
  { color: 'rgba(56, 189, 248, 0.32)', preview: '#38bdf8', label: 'Sky Glow' },
  { color: 'rgba(16, 185, 129, 0.32)', preview: '#10b981', label: 'Mint Glow' },
  { color: 'rgba(244, 63, 94, 0.32)', preview: '#f43f5e', label: 'Rose Glow' },
  { color: 'rgba(139, 92, 246, 0.35)', preview: '#8b5cf6', label: 'Violet Glow' },
  { color: 'rgba(249, 115, 22, 0.35)', preview: '#f97316', label: 'Sunset Glow' },
  { color: 'rgba(250, 204, 21, 0.32)', preview: '#facc15', label: 'Yellow Marker' },
  { color: 'rgba(20, 184, 166, 0.32)', preview: '#14b8a6', label: 'Teal Glow' },
  { color: 'rgba(236, 72, 153, 0.32)', preview: '#ec4899', label: 'Pink Marker' },
  { color: 'rgba(148, 163, 184, 0.30)', preview: '#94a3b8', label: 'Slate Shade' },
  { color: 'rgba(59, 130, 246, 0.34)', preview: '#3b82f6', label: 'Cobalt Glow' },
  { color: 'transparent', preview: 'transparent', label: 'No Highlight' }
];

let rteInitialized = false;
let savedNotesRange = null;

function hexToRgbaHighlight(hex, alpha = 0.36) {
  const clean = String(hex || '').replace('#', '').trim();
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getNotesEditorEl() {
  return document.getElementById('notesEditor');
}

function saveNotesSelection() {
  const editor = getNotesEditorEl();
  const sel = window.getSelection();
  if (!editor || !sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  if (editor.contains(range.commonAncestorContainer)) {
    savedNotesRange = range.cloneRange();
  }
}

function restoreNotesSelection() {
  const editor = getNotesEditorEl();
  if (!editor) return;
  editor.focus();
  if (!savedNotesRange) return;
  if (!editor.contains(savedNotesRange.commonAncestorContainer)) {
    savedNotesRange = null;
    return;
  }
  const sel = window.getSelection();
  if (!sel) return;
  sel.removeAllRanges();
  sel.addRange(savedNotesRange);
}

function placeCaretInsideNode(node, atEnd = true) {
  const sel = window.getSelection();
  if (!sel || !node) return;
  const range = document.createRange();
  range.selectNodeContents(node);
  range.collapse(!atEnd);
  sel.removeAllRanges();
  sel.addRange(range);
  savedNotesRange = range.cloneRange();
}

function syncCheckboxesToAttributes(editor) {
  if (!editor) return;
  editor.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
    chk.classList.add('rte-checkbox');
    chk.setAttribute('contenteditable', 'false');
    if (chk.checked) chk.setAttribute('checked', 'checked');
    else chk.removeAttribute('checked');
    const item = chk.closest('.rte-check-item');
    if (item) item.classList.toggle('is-checked', chk.checked);
  });
}

function syncAttributesToCheckboxes(editor) {
  if (!editor) return;
  editor.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
    const isChecked = chk.hasAttribute('checked');
    chk.checked = isChecked;
    chk.classList.add('rte-checkbox');
    chk.setAttribute('contenteditable', 'false');
    const item = chk.closest('.rte-check-item');
    if (item) item.classList.toggle('is-checked', isChecked);
  });
}

function updateNotesMetaCount(plainText) {
  const metaEl = document.getElementById('notesMeta');
  if (!metaEl) return;
  const len = String(plainText || '').length;
  metaEl.textContent = `${len} character${len === 1 ? '' : 's'}`;
}

function persistRichNotesFromEditor() {
  const editor = getNotesEditorEl();
  if (!editor) return;

  syncCheckboxesToAttributes(editor);

  const rawHtml = editor.innerHTML;
  const plain = extractPlainTextFromRichHtml(rawHtml);
  const hasChecklist = Boolean(editor.querySelector('.rte-check-item'));

  if (!plain && !hasChecklist) {
    if (editor.innerHTML !== '') editor.innerHTML = '';
    appStore.state.notesHtml = '';
    appStore.state.notes = '';
  } else {
    const safeHtml = sanitizeRichNotesHtml(rawHtml);
    appStore.state.notesHtml = safeHtml;
    appStore.state.notes = plain;
  }

  updateNotesMetaCount(appStore.state.notes);
  scheduleCloudSave();
}

function createChecklistItemElement(initialText = '') {
  const li = document.createElement('li');
  li.className = 'rte-check-item';

  const chk = document.createElement('input');
  chk.type = 'checkbox';
  chk.className = 'rte-checkbox';
  chk.setAttribute('contenteditable', 'false');
  chk.setAttribute('aria-label', 'Toggle checklist item');

  const span = document.createElement('span');
  span.className = 'rte-check-text';
  if (initialText) {
    span.textContent = initialText;
  } else {
    span.innerHTML = '<br>';
  }

  li.appendChild(chk);
  li.appendChild(span);
  return li;
}

function insertInteractiveChecklist() {
  const editor = getNotesEditorEl();
  if (!editor) return;
  restoreNotesSelection();

  const sel = window.getSelection();
  const anchorNode = sel?.anchorNode || null;
  const existingItem = anchorNode
    ? (anchorNode.nodeType === Node.ELEMENT_NODE ? anchorNode : anchorNode.parentElement)?.closest('.rte-check-item')
    : null;

  if (existingItem) {
    const nextItem = createChecklistItemElement('');
    existingItem.insertAdjacentElement('afterend', nextItem);
    placeCaretInsideNode(nextItem.querySelector('.rte-check-text'), false);
    persistRichNotesFromEditor();
    return;
  }

  let selectedText = '';
  if (sel && sel.rangeCount > 0 && !sel.isCollapsed && editor.contains(sel.getRangeAt(0).commonAncestorContainer)) {
    selectedText = sel.toString().trim();
    sel.getRangeAt(0).deleteContents();
  }

  const lines = selectedText
    ? selectedText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    : [''];

  const ul = document.createElement('ul');
  ul.className = 'rte-checklist';
  lines.forEach((line) => ul.appendChild(createChecklistItemElement(line)));

  if (sel && sel.rangeCount > 0 && editor.contains(sel.getRangeAt(0).commonAncestorContainer)) {
    const range = sel.getRangeAt(0);
    range.collapse(false);
    range.insertNode(ul);
  } else {
    editor.appendChild(ul);
  }

  const lastTextSpan = ul.lastElementChild?.querySelector('.rte-check-text');
  if (lastTextSpan) placeCaretInsideNode(lastTextSpan, true);
  persistRichNotesFromEditor();
}

function applyRichFontSize(pxSize) {
  const editor = getNotesEditorEl();
  if (!editor || !pxSize) return;
  restoreNotesSelection();

  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;

  if (sel.isCollapsed) {
    const span = document.createElement('span');
    span.style.fontSize = pxSize;
    span.appendChild(document.createTextNode('\u200B'));
    const range = sel.getRangeAt(0);
    range.insertNode(span);
    const nextRange = document.createRange();
    nextRange.setStart(span.firstChild, 1);
    nextRange.collapse(true);
    sel.removeAllRanges();
    sel.addRange(nextRange);
    savedNotesRange = nextRange.cloneRange();
  } else {
    try {
      document.execCommand('styleWithCSS', false, false);
      document.execCommand('fontSize', false, '7');
      editor.querySelectorAll('font[size="7"]').forEach((fontEl) => {
        const span = document.createElement('span');
        span.style.fontSize = pxSize;
        while (fontEl.firstChild) span.appendChild(fontEl.firstChild);
        fontEl.replaceWith(span);
      });
      document.execCommand('styleWithCSS', false, true);
    } catch (err) {
      // Fallback ignored gracefully
    }
    saveNotesSelection();
  }

  persistRichNotesFromEditor();
}

function applyRichExecCommand(cmd, value = null) {
  const editor = getNotesEditorEl();
  if (!editor) return;
  restoreNotesSelection();
  try {
    document.execCommand('styleWithCSS', false, true);
    if (cmd === 'hiliteColor') {
      const ok = document.execCommand('hiliteColor', false, value);
      if (!ok) document.execCommand('backColor', false, value);
    } else {
      document.execCommand(cmd, false, value);
    }
  } catch (err) {
    // Ignore unsupported browser command gracefully
  }
  saveNotesSelection();
  persistRichNotesFromEditor();
  updateRichToolbarStates();
}

function updateRichToolbarStates() {
  const editor = getNotesEditorEl();
  const sel = window.getSelection();
  if (!editor || !sel || sel.rangeCount === 0) return;
  const anchor = sel.anchorNode;
  if (!anchor || !editor.contains(anchor)) return;

  const commands = ['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList'];
  commands.forEach((cmd) => {
    const btn = document.querySelector(`[data-rte-cmd="${cmd}"]`);
    if (!btn) return;
    let active = false;
    try {
      active = document.queryCommandState(cmd);
    } catch (err) {
      active = false;
    }
    btn.classList.toggle('is-active', Boolean(active));
  });

  const anchorEl = anchor.nodeType === Node.ELEMENT_NODE ? anchor : anchor.parentElement;
  const inChecklist = Boolean(anchorEl?.closest('.rte-checklist'));
  document.getElementById('rteChecklistBtn')?.classList.toggle('is-active', inChecklist);
}

function closeRtePopovers() {
  document.getElementById('rteTextColorPopover')?.classList.add('hidden');
  document.getElementById('rteBgColorPopover')?.classList.add('hidden');
}

export function initRichNotesEditor() {
  if (rteInitialized) return;
  const editor = getNotesEditorEl();
  if (!editor) return;
  rteInitialized = true;

  const textSwatchWrap = document.getElementById('rteTextColorSwatches');
  const bgSwatchWrap = document.getElementById('rteBgColorSwatches');
  const textColorBar = document.getElementById('rteTextColorBar');
  const bgColorBar = document.getElementById('rteBgColorBar');

  if (textSwatchWrap) {
    textSwatchWrap.innerHTML = RTE_TEXT_SWATCHES.map((sw) => `
      <button
        type="button"
        data-rte-text-swatch="${esc(sw.color)}"
        title="${esc(sw.label)}"
        class="rte-swatch"
        style="background: ${esc(sw.color)};"
      ></button>
    `).join('');

    textSwatchWrap.querySelectorAll('[data-rte-text-swatch]').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => {
        const col = btn.dataset.rteTextSwatch;
        if (textColorBar) textColorBar.style.backgroundColor = col;
        applyRichExecCommand('foreColor', col);
        closeRtePopovers();
      });
    });
  }

  if (bgSwatchWrap) {
    bgSwatchWrap.innerHTML = RTE_HIGHLIGHT_SWATCHES.map((sw) => `
      <button
        type="button"
        data-rte-bg-swatch="${esc(sw.color)}"
        data-rte-bg-preview="${esc(sw.preview)}"
        title="${esc(sw.label)}"
        class="rte-swatch ${sw.color === 'transparent' ? 'relative overflow-hidden bg-black/40' : ''}"
        style="${sw.color === 'transparent' ? '' : `background: ${esc(sw.preview)};`}"
      >${sw.color === 'transparent' ? '<span class="block w-full h-[1.5px] bg-rose-400 rotate-45"></span>' : ''}</button>
    `).join('');

    bgSwatchWrap.querySelectorAll('[data-rte-bg-swatch]').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => {
        const col = btn.dataset.rteBgSwatch;
        const prev = btn.dataset.rteBgPreview;
        if (bgColorBar) bgColorBar.style.backgroundColor = prev === 'transparent' ? 'rgba(255,255,255,0.25)' : prev;
        applyRichExecCommand('hiliteColor', col);
        closeRtePopovers();
      });
    });
  }

  const textPopover = document.getElementById('rteTextColorPopover');
  const bgPopover = document.getElementById('rteBgColorPopover');

  document.getElementById('rteTextColorBtn')?.addEventListener('mousedown', (e) => e.preventDefault());
  document.getElementById('rteTextColorBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    saveNotesSelection();
    bgPopover?.classList.add('hidden');
    textPopover?.classList.toggle('hidden');
  });

  document.getElementById('rteBgColorBtn')?.addEventListener('mousedown', (e) => e.preventDefault());
  document.getElementById('rteBgColorBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    saveNotesSelection();
    textPopover?.classList.add('hidden');
    bgPopover?.classList.toggle('hidden');
  });

  document.getElementById('rteTextColorCustom')?.addEventListener('input', (e) => {
    const col = e.target.value;
    if (textColorBar) textColorBar.style.backgroundColor = col;
    applyRichExecCommand('foreColor', col);
  });

  document.getElementById('rteBgColorCustom')?.addEventListener('input', (e) => {
    const hex = e.target.value;
    if (bgColorBar) bgColorBar.style.backgroundColor = hex;
    applyRichExecCommand('hiliteColor', hexToRgbaHighlight(hex, 0.36));
  });

  document.querySelector('[data-rte-reset-text-color]')?.addEventListener('mousedown', (e) => e.preventDefault());
  document.querySelector('[data-rte-reset-text-color]')?.addEventListener('click', () => {
    if (textColorBar) textColorBar.style.backgroundColor = '#7dd3fc';
    applyRichExecCommand('foreColor', '#f8fafc');
    closeRtePopovers();
  });

  document.querySelector('[data-rte-reset-bg-color]')?.addEventListener('mousedown', (e) => e.preventDefault());
  document.querySelector('[data-rte-reset-bg-color]')?.addEventListener('click', () => {
    if (bgColorBar) bgColorBar.style.backgroundColor = 'rgba(255,255,255,0.25)';
    applyRichExecCommand('hiliteColor', 'transparent');
    closeRtePopovers();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#notesToolbar')) {
      closeRtePopovers();
    }
  });

  const fontFamilySel = document.getElementById('rteFontFamily');
  const fontSizeSel = document.getElementById('rteFontSize');

  fontFamilySel?.addEventListener('mousedown', saveNotesSelection);
  fontFamilySel?.addEventListener('change', (e) => {
    applyRichExecCommand('fontName', e.target.value);
  });

  fontSizeSel?.addEventListener('mousedown', saveNotesSelection);
  fontSizeSel?.addEventListener('change', (e) => {
    applyRichFontSize(e.target.value);
  });

  document.querySelectorAll('[data-rte-cmd]').forEach((btn) => {
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('click', () => {
      applyRichExecCommand(btn.dataset.rteCmd);
    });
  });

  const checklistBtn = document.getElementById('rteChecklistBtn');
  checklistBtn?.addEventListener('mousedown', (e) => e.preventDefault());
  checklistBtn?.addEventListener('click', () => {
    insertInteractiveChecklist();
    updateRichToolbarStates();
  });

  const clearBtn = document.getElementById('rteClearFormatBtn');
  clearBtn?.addEventListener('mousedown', (e) => e.preventDefault());
  clearBtn?.addEventListener('click', () => {
    applyRichExecCommand('removeFormat');
    applyRichExecCommand('foreColor', '#f8fafc');
    applyRichExecCommand('hiliteColor', 'transparent');
  });

  editor.addEventListener('input', () => {
    saveNotesSelection();
    persistRichNotesFromEditor();
  });

  editor.addEventListener('keyup', () => {
    saveNotesSelection();
    updateRichToolbarStates();
  });

  editor.addEventListener('mouseup', () => {
    saveNotesSelection();
    updateRichToolbarStates();
  });

  editor.addEventListener('change', (e) => {
    const chk = e.target.closest('input[type="checkbox"]');
    if (!chk) return;
    const item = chk.closest('.rte-check-item');
    if (item) item.classList.toggle('is-checked', chk.checked);
    persistRichNotesFromEditor();
  });

  editor.addEventListener('keydown', (e) => {
    const sel = window.getSelection();
    const anchor = sel?.anchorNode || null;
    const anchorEl = anchor ? (anchor.nodeType === Node.ELEMENT_NODE ? anchor : anchor.parentElement) : null;
    const checkItem = anchorEl?.closest('.rte-check-item');

    if (checkItem && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const textSpan = checkItem.querySelector('.rte-check-text');
      const currentText = (textSpan?.textContent || '').replace(/\u200B/g, '').trim();
      const ul = checkItem.closest('.rte-checklist');

      if (!currentText) {
        const p = document.createElement('div');
        p.innerHTML = '<br>';
        checkItem.remove();
        if (ul) {
          if (ul.children.length === 0) {
            ul.replaceWith(p);
          } else {
            ul.insertAdjacentElement('afterend', p);
          }
        } else {
          editor.appendChild(p);
        }
        placeCaretInsideNode(p, false);
      } else {
        const nextItem = createChecklistItemElement('');
        checkItem.insertAdjacentElement('afterend', nextItem);
        placeCaretInsideNode(nextItem.querySelector('.rte-check-text'), false);
      }
      persistRichNotesFromEditor();
      return;
    }

    if (checkItem && e.key === 'Backspace') {
      const textSpan = checkItem.querySelector('.rte-check-text');
      const currentText = (textSpan?.textContent || '').replace(/\u200B/g, '').trim();
      if (!currentText) {
        e.preventDefault();
        const prevItem = checkItem.previousElementSibling;
        const ul = checkItem.closest('.rte-checklist');
        checkItem.remove();
        if (prevItem && prevItem.classList.contains('rte-check-item')) {
          placeCaretInsideNode(prevItem.querySelector('.rte-check-text'), true);
        } else if (ul && ul.children.length === 0) {
          const p = document.createElement('div');
          p.innerHTML = '<br>';
          ul.replaceWith(p);
          placeCaretInsideNode(p, false);
        }
        persistRichNotesFromEditor();
      }
    }
  });

  editor.addEventListener('paste', (e) => {
    e.preventDefault();
    const text = e.clipboardData?.getData('text/plain') || '';
    if (!text) return;
    document.execCommand('insertText', false, text);
    persistRichNotesFromEditor();
  });
}

export function renderNotes() {
  const editor = getNotesEditorEl();
  if (!editor) return;

  const state = appStore.state;
  const targetHtml = state.notesHtml
    ? sanitizeRichNotesHtml(state.notesHtml)
    : (state.notes ? plainTextToRichHtml(state.notes) : '');

  if (!state.notesHtml && targetHtml) {
    state.notesHtml = targetHtml;
  }

  const isFocused = document.activeElement === editor;
  if (!isFocused && editor.innerHTML !== targetHtml) {
    editor.innerHTML = targetHtml;
    syncAttributesToCheckboxes(editor);
  }

  const plain = targetHtml ? extractPlainTextFromRichHtml(targetHtml) : (state.notes || '');
  state.notes = plain;
  updateNotesMetaCount(plain);
}