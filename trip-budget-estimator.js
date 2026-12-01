import {
  ICONS,
  appStore,
  uid,
  esc,
  showToast,
  openModal,
  closeModal,
  openConfirmDeleteModal,
  scheduleCloudSave
} from './trip-planner.js';

/**
 * ============================================================================
 * BUDGET EXPENSE CATEGORIES & CALCULATION HELPERS
 * ============================================================================
 */
export const BUDGET_CATEGORY_META = {
  hotel: {
    label: 'Hotels & Lodging',
    defaultName: 'Hotels & Lodging',
    placeholder: 'e.g. Riverside Hotel, Palm Desert Resort',
    icon: 'hotel',
    style: 'bg-gradient-to-br from-indigo-500/25 to-blue-500/20 border-indigo-400/40 text-indigo-300 shadow-indigo-500/15'
  },
  food: {
    label: 'Food & Dining',
    defaultName: 'Food & Dining',
    placeholder: "e.g. Peaks Dinner, Sherman's Deli",
    icon: 'food',
    style: 'bg-gradient-to-br from-amber-500/25 to-orange-500/20 border-amber-400/40 text-amber-300 shadow-amber-500/15'
  },
  transport: {
    label: 'Gas / Parking / Transit',
    defaultName: 'Gas / Parking',
    placeholder: 'e.g. Fuel refill, Mission Inn Parking',
    icon: 'drive',
    style: 'bg-gradient-to-br from-sky-500/25 to-cyan-500/20 border-sky-400/40 text-sky-300 shadow-sky-500/15'
  },
  tickets: {
    label: 'Tickets & Activities',
    defaultName: 'Tickets / Activities',
    placeholder: 'e.g. WildLights Bundle, Aerial Tramway',
    icon: 'ticket',
    style: 'bg-gradient-to-br from-orange-500/25 to-rose-500/20 border-orange-400/40 text-orange-300 shadow-orange-500/15'
  },
  flights: {
    label: 'Flights & Airfare',
    defaultName: 'Flights & Airfare',
    placeholder: 'e.g. Round-trip tickets, Checked bags',
    icon: 'plane',
    style: 'bg-gradient-to-br from-violet-500/25 to-fuchsia-500/20 border-violet-400/40 text-violet-300 shadow-violet-500/15'
  },
  shopping: {
    label: 'Shopping & Souvenirs',
    defaultName: 'Shopping & Souvenirs',
    placeholder: 'e.g. Gift shop, Holiday ornaments',
    icon: 'bag',
    style: 'bg-gradient-to-br from-pink-500/25 to-rose-500/20 border-pink-400/40 text-pink-300 shadow-pink-500/15'
  },
  other: {
    label: 'Essentials & Misc',
    defaultName: 'Essentials & Misc',
    placeholder: 'e.g. Snacks, Travel supplies, Tips',
    icon: 'wallet',
    style: 'bg-gradient-to-br from-emerald-500/25 to-teal-500/20 border-emerald-400/40 text-emerald-300 shadow-emerald-500/15'
  },
  custom: {
    label: 'Custom Expense',
    defaultName: '',
    placeholder: 'e.g. Item or vendor description',
    icon: 'highlight',
    style: 'bg-gradient-to-br from-orange-400/25 to-sky-400/25 border-white/30 text-sky-200 shadow-sky-500/15'
  }
};

export function inferBudgetCategory(item) {
  if (item?.category && BUDGET_CATEGORY_META[item.category]) return item.category;
  const lbl = String(item?.label || '').toLowerCase();
  if (/hotel|stay|resort|lodg|airbnb|motel|room|night/.test(lbl)) return 'hotel';
  if (/food|din|meal|lunch|dinner|breakfast|snack|coffee|restaurant/.test(lbl)) return 'food';
  if (/gas|park|fuel|car|drive|uber|lyft|transit|toll|rental/.test(lbl)) return 'transport';
  if (/ticket|activit|zoo|tram|museum|pass|tour|farm|entry|show/.test(lbl)) return 'tickets';
  if (/flight|air|plane|baggage|airport/.test(lbl)) return 'flights';
  if (/shop|souvenir|gift|merch|clothes/.test(lbl)) return 'shopping';
  if (/misc|other|essential|tip|supply/.test(lbl)) return 'other';
  return 'custom';
}

export function getItemFinalCost(item) {
  if (Array.isArray(item?.finalEntries) && item.finalEntries.length > 0) {
    return item.finalEntries.reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
  }
  if (item?.final !== null && item?.final !== '' && item?.final !== undefined && !Number.isNaN(Number(item.final))) {
    return Number(item.final);
  }
  return null;
}

/**
 * ============================================================================
 * BUDGET ESTIMATOR RENDERER & LIVE TOTALS
 * ============================================================================
 */
export function updateRowDiffBadge(row) {
  const badgeEl = document.querySelector(`[data-diff-badge="${row.id}"]`);
  if (!badgeEl) return;
  const estVal = Number(row.estimated) || 0;
  const finVal = getItemFinalCost(row);
  if (finVal === null) {
    badgeEl.innerHTML = '';
    return;
  }
  badgeEl.classList.remove('hidden');
  const diff = finVal - estVal;
  if (diff === 0) {
    badgeEl.innerHTML = `<span class="text-[10px] font-semibold text-sky-300">Exact match</span>`;
  } else if (diff < 0) {
    badgeEl.innerHTML = `<span class="text-[10px] font-semibold text-emerald-300">−$${Math.abs(diff).toFixed(2)} saved</span>`;
  } else {
    badgeEl.innerHTML = `<span class="text-[10px] font-semibold text-rose-300">+$${diff.toFixed(2)} over</span>`;
  }
}

export function updateBudgetTotals(animateFinal = false) {
  const state = appStore.state;
  const items = Array.isArray(state?.budget?.items) ? state.budget.items : [];
  const estTotal = items.reduce((acc, i) => acc + (Number(i.estimated) || 0), 0);
  const itemsWithFinal = items.filter((i) => getItemFinalCost(i) !== null);
  const finTotal = itemsWithFinal.reduce((acc, i) => acc + (getItemFinalCost(i) || 0), 0);

  const fmtEst = `$${estTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const fmtFin = `$${finTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const estEl = document.getElementById('estimatedTotal');
  const finalEl = document.getElementById('finalTotal');
  const heroBudgetEl = document.getElementById('heroBudgetMini');
  const heroFinalEl = document.getElementById('heroFinalMini');
  const diffEl = document.getElementById('budgetDiffBadge');

  if (estEl) estEl.textContent = fmtEst;
  if (finalEl) {
    finalEl.textContent = fmtFin;
    if (animateFinal) {
      finalEl.classList.remove('animate-budgetPop');
      void finalEl.offsetWidth;
      finalEl.classList.add('animate-budgetPop');
    }
  }
  if (heroBudgetEl) {
    heroBudgetEl.innerHTML = `${fmtEst} <span class="text-[11px] font-medium text-white/60">est.</span>`;
  }
  if (heroFinalEl) {
    heroFinalEl.innerHTML = `${fmtFin} <span class="text-[11px] font-medium text-sky-300/80">final</span>`;
  }

  if (!diffEl) return;
  if (itemsWithFinal.length === 0) {
    diffEl.className = 'text-[11px] text-white/50 mt-0.5';
    diffEl.textContent = 'Enter final costs to compare';
  } else {
    const diff = finTotal - estTotal;
    const absFmt = `$${Math.abs(diff).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (diff === 0) {
      diffEl.className = 'text-[11px] font-semibold text-sky-300 mt-0.5';
      diffEl.textContent = 'Right on estimated budget';
    } else if (diff < 0) {
      diffEl.className = 'text-[11px] font-semibold text-emerald-300 mt-0.5';
      diffEl.textContent = `${absFmt} under estimate`;
    } else {
      diffEl.className = 'text-[11px] font-semibold text-rose-300 mt-0.5';
      diffEl.textContent = `${absFmt} over estimate`;
    }
  }
}

export function renderBudget() {
  const state = appStore.state;
  const tContainer = document.getElementById('travelersContainer');
  const rContainer = document.getElementById('budgetRowsContainer');
  if (!tContainer || !rContainer) return;

  const travelers = [
    { key: 'adults', label: 'Adults', sub: '18+ yrs' },
    { key: 'kids', label: 'Kids', sub: '3–17 yrs' },
    { key: 'infants', label: 'Infants', sub: 'Under 3' }
  ];

  tContainer.innerHTML = travelers.map((t) => `
    <div class="rounded-2xl bg-black/35 border border-white/10 p-2.5 text-center">
      <div class="text-[11px] font-semibold text-white/90">${t.label}</div>
      <div class="text-[10px] text-white/45 mb-2">${t.sub}</div>
      <div class="flex items-center justify-center gap-1.5">
        <button type="button" data-step-key="${t.key}" data-step-dir="-1" class="w-7 h-7 sm:w-6 sm:h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center cursor-pointer">−</button>
        <span class="w-5 text-sm font-bold text-white tabular-nums">${state.budget[t.key]}</span>
        <button type="button" data-step-key="${t.key}" data-step-dir="1" class="w-7 h-7 sm:w-6 sm:h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center cursor-pointer">+</button>
      </div>
    </div>
  `).join('');

  tContainer.querySelectorAll('[data-step-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.stepKey;
      const min = key === 'adults' ? 1 : 0;
      state.budget[key] = Math.max(min, Math.min(20, state.budget[key] + Number(btn.dataset.stepDir)));
      renderBudget();
      scheduleCloudSave();
    });
  });

  if (state.budget.items.length === 0) {
    rContainer.innerHTML = `<div class="rounded-2xl border border-dashed border-white/12 bg-black/20 p-4 text-center text-xs text-white/50">No expenses yet. Click "+ Cost" to add one.</div>`;
  } else {
    rContainer.innerHTML = state.budget.items.map((item) => {
      const catKey = inferBudgetCategory(item);
      const catMeta = BUDGET_CATEGORY_META[catKey] || BUDGET_CATEGORY_META.custom;
      const entries = Array.isArray(item.finalEntries) ? item.finalEntries : [];
      const estVal = Number(item.estimated) || 0;
      const finVal = getItemFinalCost(item);
      const hasFinal = finVal !== null;
      const isExpanded = appStore.expandedBudgetIds.has(item.id);
      const diff = hasFinal ? finVal - estVal : null;
      const pctUsed = estVal > 0 && hasFinal ? Math.min(100, Math.round((finVal / estVal) * 100)) : 0;
      const isOver = hasFinal && estVal > 0 && finVal > estVal;

      const diffBadge = hasFinal
        ? diff === 0
          ? `<span class="text-[10px] font-semibold text-sky-300">Exact match</span>`
          : diff < 0
            ? `<span class="text-[10px] font-semibold text-emerald-300">−$${Math.abs(diff).toFixed(2)} saved</span>`
            : `<span class="text-[10px] font-semibold text-rose-300">+$${diff.toFixed(2)} over</span>`
        : '';

      return `
        <div class="group rounded-2xl border ${isExpanded ? 'border-sky-400/35 bg-white/[0.06] shadow-lg shadow-sky-950/30' : 'border-white/8 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/15'} p-3 sm:p-2.5 transition-all duration-300 space-y-2.5 sm:space-y-2">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-2">
            <div class="flex items-center gap-2.5 sm:gap-2 min-w-0 flex-1">
              <span title="${esc(catMeta.label)}" class="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 shadow-md transition-transform duration-300 group-hover:scale-105 ${catMeta.style}">
                ${ICONS[catMeta.icon]}
              </span>
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between sm:justify-start gap-1">
                  <span class="text-xs sm:text-sm font-medium text-white/95 truncate">${esc(item.label)}</span>
                  <div class="flex items-center gap-0.5 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button type="button" data-edit-budget="${esc(item.id)}" title="Edit expense & category" class="p-1 rounded-lg text-white/55 hover:text-sky-300 hover:bg-sky-400/15 cursor-pointer">${ICONS.edit}</button>
                    <button type="button" data-del-budget="${esc(item.id)}" title="Remove cost" class="p-1 rounded-lg text-white/45 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer">${ICONS.trash}</button>
                  </div>
                </div>
                ${item.note ? `<p class="text-[10px] text-white/45 truncate">${esc(item.note)}</p>` : ''}
              </div>
            </div>

            <div class="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-1.5 shrink-0">
              <div>
                <span class="block sm:hidden text-[10px] font-bold uppercase tracking-wider text-white/45 mb-1">Estimated</span>
                <div class="relative">
                  <span class="absolute left-2.5 sm:left-2 top-1/2 -translate-y-1/2 text-xs sm:text-[11px] text-white/40">$</span>
                  <input type="number" inputmode="decimal" min="0" step="1" value="${estVal}" data-budget-est="${esc(item.id)}" aria-label="Estimated cost for ${esc(item.label)}" class="w-full sm:w-[70px] rounded-xl border border-white/10 bg-black/40 pl-6 sm:pl-5 pr-2 sm:pr-1.5 py-1.5 text-xs font-semibold text-right text-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 tabular-nums" />
                </div>
              </div>

              <div>
                <span class="block sm:hidden text-[10px] font-bold uppercase tracking-wider text-sky-300/80 mb-1">Final</span>
                ${entries.length > 0 ? `
                  <button
                    type="button"
                    data-toggle-breakdown="${esc(item.id)}"
                    title="Click to view or add itemized final costs"
                    class="w-full sm:w-[74px] rounded-xl border border-sky-400/40 bg-gradient-to-r from-sky-500/20 to-indigo-500/20 hover:from-sky-500/30 hover:to-indigo-500/30 px-2.5 sm:px-2 py-2 sm:py-1.5 text-xs font-bold text-right text-sky-100 tabular-nums transition-all duration-200 hover:scale-[1.03] active:scale-95 cursor-pointer shadow-sm shadow-sky-500/15"
                  >$${finVal.toFixed(0)}</button>
                ` : `
                  <div class="relative">
                    <span class="absolute left-2.5 sm:left-2 top-1/2 -translate-y-1/2 text-xs sm:text-[11px] text-sky-300/60">$</span>
                    <input type="number" inputmode="decimal" min="0" step="1" placeholder="—" value="${hasFinal ? finVal : ''}" data-budget-final="${esc(item.id)}" aria-label="Final cost for ${esc(item.label)}" class="w-full sm:w-[74px] rounded-xl border border-sky-400/20 bg-sky-500/10 pl-6 sm:pl-5 pr-2 sm:pr-1.5 py-1.5 text-xs font-semibold text-right text-sky-100 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-sky-400/50 tabular-nums" />
                  </div>
                `}
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 sm:pl-10">
            <button
              type="button"
              data-toggle-breakdown="${esc(item.id)}"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 sm:py-0.5 rounded-full text-[10px] font-semibold transition-all duration-200 cursor-pointer ${
                entries.length > 0
                  ? 'bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/30 text-sky-200'
                  : 'bg-white/[0.06] hover:bg-white/15 border border-white/10 text-white/60 hover:text-white'
              }"
            >
              <span class="text-sky-300">${ICONS.receipt}</span>
              <span>${entries.length > 0 ? `${entries.length} Final Detail${entries.length === 1 ? '' : 's'}` : '+ Final Details'}</span>
              <span class="transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}">${ICONS.chevronDown}</span>
            </button>
            <div data-diff-badge="${esc(item.id)}" class="shrink-0">${diffBadge}</div>
          </div>

          ${isExpanded ? `
            <div class="mt-2 rounded-2xl bg-black/40 border border-sky-400/20 p-3 space-y-2.5 animate-slideDown">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-[10px] font-bold uppercase tracking-wider text-sky-300">Itemized Final Cost Breakdown</span>
                <span class="text-[11px] font-bold text-white tabular-nums">
                  ${hasFinal ? `$${finVal.toFixed(2)}` : '$0.00'} <span class="text-white/40 font-normal">/ $${estVal.toFixed(0)} est.</span>
                </span>
              </div>

              ${estVal > 0 && hasFinal ? `
                <div class="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-500 ${isOver ? 'bg-gradient-to-r from-orange-400 to-rose-500' : 'bg-gradient-to-r from-emerald-400 to-sky-400'}" style="width: ${pctUsed}%;"></div>
                </div>
              ` : ''}

              <div class="space-y-1.5">
                ${entries.length === 0 ? `
                  <p class="text-[11px] text-white/45 leading-relaxed">
                    Split this final cost into individual receipts or bookings below (e.g. ${esc(catMeta.placeholder.replace(/^e\.g\.\s*/i, ''))}).
                  </p>
                ` : entries.map((entry, idx) => `
                  <div class="group/sub flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-2.5 py-1.5 animate-rowEnter" style="animation-delay: ${idx * 35}ms;">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-orange-400 to-sky-400 shrink-0"></span>
                      <span class="text-xs text-white/90 truncate">${esc(entry.detail)}</span>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <span class="text-xs font-bold text-sky-200 tabular-nums">$${(Number(entry.amount) || 0).toFixed(2)}</span>
                      <button type="button" data-del-entry-item="${esc(item.id)}" data-del-entry-id="${esc(entry.id)}" title="Remove detail" class="p-1 rounded-lg text-white/40 hover:text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer">${ICONS.close}</button>
                    </div>
                  </div>
                `).join('')}
              </div>

              <form data-add-entry-form="${esc(item.id)}" class="flex flex-wrap sm:flex-nowrap items-center gap-1.5 pt-1">
                <input
                  type="text"
                  name="detail"
                  placeholder="${esc(catMeta.placeholder)}"
                  class="w-full sm:flex-1 sm:min-w-[110px] rounded-xl border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40"
                />
                <div class="relative flex-1 sm:flex-none sm:w-[82px]">
                  <span class="absolute left-2.5 sm:left-2 top-1/2 -translate-y-1/2 text-xs sm:text-[11px] text-sky-300/70">$</span>
                  <input
                    type="number"
                    inputmode="decimal"
                    name="amount"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    class="w-full rounded-xl border border-sky-400/25 bg-sky-500/10 pl-6 sm:pl-5 pr-2 py-1.5 text-xs font-semibold text-right text-sky-100 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-sky-400/50 tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  class="px-3 sm:px-2.5 py-2 sm:py-1.5 rounded-xl bg-gradient-to-r from-orange-500/90 to-sky-500/90 hover:from-orange-400 hover:to-sky-400 text-white text-xs font-semibold shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                >+ Add</button>
              </form>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  rContainer.querySelectorAll('[data-budget-est]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const row = state.budget.items.find((i) => i.id === inp.dataset.budgetEst);
      if (row) {
        row.estimated = Math.max(0, Number(inp.value) || 0);
        updateRowDiffBadge(row);
        updateBudgetTotals();
        scheduleCloudSave();
      }
    });
  });

  rContainer.querySelectorAll('[data-budget-final]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const row = state.budget.items.find((i) => i.id === inp.dataset.budgetFinal);
      if (row) {
        row.final = inp.value === '' ? null : Math.max(0, Number(inp.value) || 0);
        updateRowDiffBadge(row);
        updateBudgetTotals(true);
        scheduleCloudSave();
      }
    });
  });

  rContainer.querySelectorAll('[data-toggle-breakdown]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleBreakdown;
      if (appStore.expandedBudgetIds.has(id)) {
        appStore.expandedBudgetIds.delete(id);
      } else {
        appStore.expandedBudgetIds.add(id);
      }
      renderBudget();
    });
  });

  rContainer.querySelectorAll('[data-add-entry-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const row = state.budget.items.find((i) => i.id === form.dataset.addEntryForm);
      if (!row) return;
      const detailInp = form.querySelector('input[name="detail"]');
      const amountInp = form.querySelector('input[name="amount"]');
      const detail = detailInp.value.trim();
      const amountRaw = amountInp.value.trim();
      if (!detail || amountRaw === '') {
        return showToast('Enter both a detail name and cost amount', 'error');
      }
      const amount = Math.max(0, Number(amountRaw) || 0);
      if (!Array.isArray(row.finalEntries)) row.finalEntries = [];
      if (row.finalEntries.length === 0 && row.final !== null && row.final !== '' && Number(row.final) > 0) {
        row.finalEntries.push({ id: uid('fe'), detail: 'Previous Final Entry', amount: Number(row.final) });
      }
      row.finalEntries.push({ id: uid('fe'), detail, amount });
      row.final = getItemFinalCost(row);
      appStore.expandedBudgetIds.add(row.id);
      renderBudget();
      updateBudgetTotals(true);
      scheduleCloudSave();
      showToast(`Added "${detail}" ($${amount.toFixed(2)})`);
    });
  });

  rContainer.querySelectorAll('[data-del-entry-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = state.budget.items.find((i) => i.id === btn.dataset.delEntryItem);
      if (!row || !Array.isArray(row.finalEntries)) return;
      row.finalEntries = row.finalEntries.filter((e) => e.id !== btn.dataset.delEntryId);
      row.final = row.finalEntries.length > 0 ? getItemFinalCost(row) : null;
      renderBudget();
      updateBudgetTotals(true);
      scheduleCloudSave();
      showToast('Final cost detail removed');
    });
  });

  rContainer.querySelectorAll('[data-edit-budget]').forEach((btn) => {
    btn.addEventListener('click', () => openBudgetModal(btn.dataset.editBudget));
  });

  rContainer.querySelectorAll('[data-del-budget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.budget.items.find((i) => i.id === btn.dataset.delBudget);
      if (!item) return;
      openConfirmDeleteModal({
        title: 'Delete Budget Expense',
        itemName: `${item.label} ($${Number(item.estimated) || 0} est.)`,
        detail: 'Do you want to remove this expense from your budget estimator?',
        onConfirm: () => {
          state.budget.items = state.budget.items.filter((i) => i.id !== item.id);
          appStore.expandedBudgetIds.delete(item.id);
          renderBudget();
          scheduleCloudSave();
          showToast('Budget item removed');
        }
      });
    });
  });

  updateBudgetTotals();
}

/**
 * ============================================================================
 * ADD / EDIT BUDGET EXPENSE MODAL (Category Icon Picker & Itemized Final Sum)
 * ============================================================================
 */
export function openBudgetModal(itemId = null) {
  const state = appStore.state;
  const existing = itemId ? state.budget.items.find((i) => i.id === itemId) : null;
  let selectedCategory = existing ? inferBudgetCategory(existing) : 'hotel';
  const initialEntries = existing
    ? (Array.isArray(existing.finalEntries) && existing.finalEntries.length > 0
        ? existing.finalEntries.map((e) => ({ ...e }))
        : (existing.final !== null && existing.final !== '' && !Number.isNaN(Number(existing.final))
            ? [{ id: uid('fe'), detail: 'Final Cost', amount: Number(existing.final) }]
            : []))
    : [];
  let modalEntries = initialEntries;

  const selectedMeta = BUDGET_CATEGORY_META[selectedCategory] || BUDGET_CATEGORY_META.custom;
  const isCustomInitial = selectedCategory === 'custom' || (existing && existing.label && existing.label !== selectedMeta.defaultName);
  const inp = 'w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition-all';

  const dropdownItemsHtml = Object.entries(BUDGET_CATEGORY_META).map(([key, meta]) => `
    <button
      type="button"
      data-cat-option="${key}"
      class="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition-all duration-150 hover:bg-white/10 hover:translate-x-0.5 cursor-pointer ${selectedCategory === key ? 'bg-sky-500/20 border border-sky-400/35' : 'border border-transparent'}"
    >
      <div class="flex items-center gap-2.5 min-w-0">
        <span class="w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${meta.style}">${ICONS[meta.icon]}</span>
        <span class="text-xs sm:text-sm font-medium text-white truncate">${esc(meta.label)}</span>
      </div>
      ${key === 'custom' ? `<span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-400/20 text-orange-200">Custom</span>` : ''}
    </button>
  `).join('');

  openModal({
    title: existing ? 'Edit Budget Expense' : 'Add Budget Expense',
    bodyHtml: `
      <div class="space-y-4">
        <div class="relative space-y-2">
          <label class="block text-xs font-semibold text-white/60">Expense Category &amp; Name</label>
          <button
            id="bCatTrigger"
            type="button"
            class="w-full flex items-center justify-between gap-3 rounded-2xl border border-white/15 hover:border-sky-400/40 bg-black/45 px-3.5 py-2.5 text-left transition-all duration-200 cursor-pointer"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <span id="bCatIconBadge" class="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 ${selectedMeta.style}">
                ${ICONS[selectedMeta.icon]}
              </span>
              <div class="min-w-0">
                <div id="bCatTriggerLabel" class="text-sm font-semibold text-white truncate">${esc(selectedMeta.label)}</div>
                <div class="text-[10px] text-white/45">Click to choose category or Custom</div>
              </div>
            </div>
            <span id="bCatChevron" class="text-white/60 transition-transform duration-300 shrink-0">${ICONS.chevronDown}</span>
          </button>

          <div id="bCatMenu" class="hidden rounded-2xl border border-white/20 bg-[#141720]/98 backdrop-blur-2xl p-2 space-y-1 shadow-2xl shadow-black/70 max-h-56 overflow-y-auto animate-slideDown">
            ${dropdownItemsHtml}
          </div>

          <div id="bCustomNameWrap" class="${isCustomInitial ? '' : 'hidden'} pt-1 animate-slideDown">
            <label class="block text-[11px] font-semibold text-orange-200/90 mb-1">Custom Expense Name</label>
            <input id="bLabel" placeholder="e.g. Boutique Hotels, Disney Tickets, Car Rental" class="${inp} border-orange-400/30" value="${esc(existing ? existing.label : (selectedMeta.defaultName || ''))}" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-white/60 mb-1">Estimated Cost ($)</label>
            <input id="bEst" type="number" min="0" step="0.01" value="${existing ? (Number(existing.estimated) || 0) : 100}" class="${inp}" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-white/60 mb-1">General Note <span class="text-white/40 font-normal">(Optional)</span></label>
            <input id="bNote" placeholder="e.g. 3 nights across 2 cities" class="${inp}" value="${esc(existing ? (existing.note || '') : '')}" />
          </div>
        </div>

        <div class="rounded-2xl border border-sky-400/25 bg-sky-500/[0.06] p-3.5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-xs font-semibold text-sky-200 flex items-center gap-1.5">
                <span>${ICONS.receipt}</span>
                <span>Final Cost Breakdown</span>
              </div>
              <p class="text-[11px] text-white/50 mt-0.5">Add each hotel, meal, or receipt separately — auto-totals below.</p>
            </div>
            <div class="text-right shrink-0">
              <div class="text-[10px] uppercase tracking-wider text-white/45 font-bold">Final Sum</div>
              <div id="bModalFinalSum" class="text-base font-bold bg-gradient-to-r from-orange-300 to-sky-300 bg-clip-text text-transparent tabular-nums">$0.00</div>
            </div>
          </div>

          <div id="bModalEntriesList" class="space-y-1.5 max-h-36 overflow-y-auto pr-0.5"></div>

          <div class="flex items-center gap-1.5 pt-1">
            <input id="bNewEntryDetail" type="text" placeholder="${esc(selectedMeta.placeholder)}" class="flex-1 min-w-0 rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40" />
            <div class="relative w-24 shrink-0">
              <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-sky-300/70">$</span>
              <input id="bNewEntryAmount" type="number" min="0" step="0.01" placeholder="0.00" class="w-full rounded-xl border border-sky-400/25 bg-sky-500/10 pl-6 pr-2 py-2 text-xs font-semibold text-right text-sky-100 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-sky-400/50 tabular-nums" />
            </div>
            <button id="bAddEntryBtn" type="button" class="px-3 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-sky-500 hover:from-orange-400 hover:to-sky-400 text-white text-xs font-semibold shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0">+ Add</button>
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
          if (pendingDetail && pendingAmtRaw !== '') {
            modalEntries.push({ id: uid('fe'), detail: pendingDetail, amount: Math.max(0, Number(pendingAmtRaw) || 0) });
          }

          const meta = BUDGET_CATEGORY_META[selectedCategory] || BUDGET_CATEGORY_META.custom;
          const customTyped = document.getElementById('bLabel')?.value.trim() || '';
          const label = selectedCategory === 'custom'
            ? customTyped
            : (customTyped || meta.defaultName || meta.label);

          if (!label) return showToast('Please enter a custom expense name', 'error');

          const estimated = Math.max(0, Number(document.getElementById('bEst').value) || 0);
          const note = document.getElementById('bNote').value.trim();
          const computedFinal = modalEntries.length > 0
            ? modalEntries.reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
            : null;

          if (existing) {
            existing.category = selectedCategory;
            existing.label = label;
            existing.estimated = estimated;
            existing.final = computedFinal;
            existing.finalEntries = modalEntries;
            existing.note = note;
            if (modalEntries.length > 0) appStore.expandedBudgetIds.add(existing.id);
            showToast('Expense updated');
          } else {
            const newId = uid('b');
            state.budget.items.push({
              id: newId,
              category: selectedCategory,
              label,
              estimated,
              final: computedFinal,
              finalEntries: modalEntries,
              note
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
  const customWrapEl = document.getElementById('bCustomNameWrap');
  const labelInp = document.getElementById('bLabel');
  const detailInp = document.getElementById('bNewEntryDetail');
  const amtInp = document.getElementById('bNewEntryAmount');
  const entriesListEl = document.getElementById('bModalEntriesList');
  const finalSumEl = document.getElementById('bModalFinalSum');

  function renderModalEntries(animateSum = false) {
    const sum = modalEntries.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
    finalSumEl.textContent = `$${sum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (animateSum) {
      finalSumEl.classList.remove('animate-budgetPop');
      void finalSumEl.offsetWidth;
      finalSumEl.classList.add('animate-budgetPop');
    }

    if (modalEntries.length === 0) {
      entriesListEl.innerHTML = `<div class="rounded-xl border border-dashed border-white/10 bg-black/25 px-3 py-2 text-[11px] text-white/40 text-center">No final items added yet — add individual costs below.</div>`;
      return;
    }

    entriesListEl.innerHTML = modalEntries.map((entry) => `
      <div class="flex items-center justify-between gap-2 rounded-xl bg-black/40 border border-white/10 px-3 py-1.5 animate-rowEnter">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-orange-400 to-sky-400 shrink-0"></span>
          <span class="text-xs text-white/90 truncate">${esc(entry.detail)}</span>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span class="text-xs font-bold text-sky-200 tabular-nums">$${(Number(entry.amount) || 0).toFixed(2)}</span>
          <button type="button" data-modal-del-entry="${esc(entry.id)}" class="p-1 rounded-lg text-white/45 hover:text-rose-300 hover:bg-rose-500/20 cursor-pointer">${ICONS.close}</button>
        </div>
      </div>
    `).join('');

    entriesListEl.querySelectorAll('[data-modal-del-entry]').forEach((delBtn) => {
      delBtn.addEventListener('click', () => {
        modalEntries = modalEntries.filter((e) => e.id !== delBtn.dataset.modalDelEntry);
        renderModalEntries(true);
      });
    });
  }

  const addModalEntry = () => {
    const detail = detailInp.value.trim();
    const amtRaw = amtInp.value.trim();
    if (!detail || amtRaw === '') return showToast('Enter detail name and amount', 'error');
    modalEntries.push({ id: uid('fe'), detail, amount: Math.max(0, Number(amtRaw) || 0) });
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

  triggerBtn?.addEventListener('click', () => {
    const isHidden = menuEl.classList.contains('hidden');
    menuEl.classList.toggle('hidden');
    chevronEl.classList.toggle('rotate-180', isHidden);
  });

  menuEl?.querySelectorAll('[data-cat-option]').forEach((optBtn) => {
    optBtn.addEventListener('click', () => {
      selectedCategory = optBtn.dataset.catOption;
      const meta = BUDGET_CATEGORY_META[selectedCategory] || BUDGET_CATEGORY_META.custom;

      iconBadgeEl.className = `w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 animate-budgetPop ${meta.style}`;
      iconBadgeEl.innerHTML = ICONS[meta.icon];
      triggerLabelEl.textContent = meta.label;
      detailInp.placeholder = meta.placeholder;

      menuEl.querySelectorAll('[data-cat-option]').forEach((b) => {
        const active = b.dataset.catOption === selectedCategory;
        b.classList.toggle('bg-sky-500/20', active);
        b.classList.toggle('border-sky-400/35', active);
        b.classList.toggle('border-transparent', !active);
      });

      if (selectedCategory === 'custom') {
        customWrapEl.classList.remove('hidden');
        if (!existing || Object.values(BUDGET_CATEGORY_META).some((m) => m.defaultName === labelInp.value.trim())) {
          labelInp.value = '';
        }
        setTimeout(() => labelInp.focus(), 80);
      } else {
        customWrapEl.classList.add('hidden');
        labelInp.value = meta.defaultName;
      }

      menuEl.classList.add('hidden');
      chevronEl.classList.remove('rotate-180');
    });
  });

  renderModalEntries(false);
}