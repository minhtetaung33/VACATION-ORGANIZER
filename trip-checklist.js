import {
  ICONS,
  appStore,
  uid,
  esc,
  showToast,
  openModal,
  closeModal,
  openConfirmDeleteModal,
  scheduleCloudSave,
  renderHero
} from './trip-planner.js';

/**
 * ============================================================================
 * READINESS PROGRESS STATS
 * ============================================================================
 */
export function getReadinessStats() {
  let total = 0;
  let done = 0;
  const checklists = Array.isArray(appStore.state?.checklists) ? appStore.state.checklists : [];
  checklists.forEach((g) => {
    const items = Array.isArray(g?.items) ? g.items : [];
    total += items.length;
    done += items.filter((i) => i.done).length;
  });
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { done, total, percent };
}

/**
 * ============================================================================
 * TRIP READINESS CHECKLIST RENDERER
 * ============================================================================
 */
export function renderChecklist() {
  const state = appStore.state;
  const { done, total, percent } = getReadinessStats();

  const checkCountEl = document.getElementById('checkCount');
  const progressBadgeEl = document.getElementById('progressBadge');
  const progressBarEl = document.getElementById('progressBar');
  const container = document.getElementById('checklistContainer');

  if (checkCountEl) checkCountEl.textContent = `${done} of ${total} complete`;
  if (progressBadgeEl) progressBadgeEl.textContent = `${percent}%`;
  if (progressBarEl) progressBarEl.style.width = `${percent}%`;
  renderHero();

  if (!container) return;

  if (!Array.isArray(state.checklists)) state.checklists = [];

  if (state.checklists.length === 0) {
    container.innerHTML = `<div class="rounded-2xl border border-dashed border-white/12 bg-black/20 p-5 text-center text-xs text-white/50">No checklist categories yet. Click "+ New Checklist" above to create one.</div>`;
    return;
  }

  container.innerHTML = state.checklists.map((group) => `
    <div class="space-y-2">
      <div class="group/cat flex items-center justify-between gap-2">
        <h4 class="text-[11px] font-bold uppercase tracking-wider text-white/50 truncate">${esc(group.title)}</h4>
        <div class="flex items-center gap-0.5 shrink-0 opacity-100 sm:opacity-0 sm:group-hover/cat:opacity-100 transition-opacity duration-200">
          <button type="button" data-edit-cat="${esc(group.id)}" title="Rename category" class="p-1 rounded-lg text-white/45 hover:text-sky-300 hover:bg-sky-400/15 cursor-pointer">${ICONS.edit}</button>
          <button type="button" data-del-cat="${esc(group.id)}" title="Delete category" class="p-1 rounded-lg text-white/40 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer">${ICONS.trash}</button>
        </div>
      </div>
      <div class="space-y-1">
        ${group.items.length === 0
          ? `<p class="text-[11px] text-white/40 px-2 py-1">No items yet. Add one below.</p>`
          : group.items.map((item) => `
          <div class="group flex items-start gap-2.5 p-2 rounded-xl hover:bg-white/[0.06] transition-colors">
            <button type="button" data-check-group="${esc(group.id)}" data-check-id="${esc(item.id)}" class="mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
              item.done
                ? 'bg-gradient-to-br from-orange-400 to-sky-400 border-transparent text-slate-950'
                : 'border-white/25 bg-black/30 hover:border-sky-400'
            }">${item.done ? ICONS.check : ''}</button>
            <span data-check-group="${esc(group.id)}" data-check-id="${esc(item.id)}" class="flex-1 min-w-0 break-words text-xs sm:text-sm leading-snug cursor-pointer select-none transition-colors ${
              item.done ? 'line-through text-white/35' : 'text-white/85'
            }">${esc(item.text)}</span>
            <div class="flex items-center gap-0.5 shrink-0 transition-opacity opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
              <button type="button" data-edit-check-group="${esc(group.id)}" data-edit-check-id="${esc(item.id)}" title="Edit item" class="p-1 rounded-lg text-white/45 hover:text-sky-300 hover:bg-sky-400/15 transition-colors cursor-pointer">${ICONS.edit}</button>
              <button type="button" data-del-check-group="${esc(group.id)}" data-del-check-id="${esc(item.id)}" title="Remove item" class="p-1 rounded-lg text-white/40 hover:text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer">${ICONS.trash}</button>
            </div>
          </div>
        `).join('')}
      </div>
      <form data-add-check-form="${esc(group.id)}" class="flex items-center gap-1.5 pt-1">
        <input type="text" placeholder="Add to ${esc(group.title.toLowerCase())}..." class="flex-1 min-w-0 rounded-xl border border-white/10 bg-black/35 px-3 py-1.5 text-xs text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40" />
        <button type="submit" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0">Add</button>
      </form>
    </div>
  `).join('');

  container.querySelectorAll('[data-edit-cat]').forEach((btn) => {
    btn.addEventListener('click', () => openChecklistCategoryModal(btn.dataset.editCat));
  });

  container.querySelectorAll('[data-del-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = state.checklists.find((g) => g.id === btn.dataset.delCat);
      if (!group) return;
      openConfirmDeleteModal({
        title: 'Delete Checklist Category',
        itemName: group.title,
        detail: `This will remove "${group.title}" and all ${group.items.length} item${group.items.length === 1 ? '' : 's'} inside it.`,
        confirmLabel: 'Yes, Delete Category',
        onConfirm: () => {
          state.checklists = state.checklists.filter((g) => g.id !== group.id);
          renderChecklist();
          scheduleCloudSave();
          showToast('Category removed');
        }
      });
    });
  });

  container.querySelectorAll('[data-check-id]').forEach((el) => {
    el.addEventListener('click', () => {
      const group = state.checklists.find((g) => g.id === el.dataset.checkGroup);
      const item = group?.items.find((i) => i.id === el.dataset.checkId);
      if (item) {
        item.done = !item.done;
        renderChecklist();
        scheduleCloudSave();
      }
    });
  });

  container.querySelectorAll('[data-edit-check-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openChecklistItemModal(btn.dataset.editCheckGroup, btn.dataset.editCheckId);
    });
  });

  container.querySelectorAll('[data-del-check-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const group = state.checklists.find((g) => g.id === btn.dataset.delCheckGroup);
      const item = group?.items.find((i) => i.id === btn.dataset.delCheckId);
      if (!group || !item) return;
      openConfirmDeleteModal({
        title: 'Delete Checklist Item',
        itemName: item.text,
        detail: 'Do you want to remove this item from your trip readiness checklist?',
        onConfirm: () => {
          group.items = group.items.filter((i) => i.id !== item.id);
          renderChecklist();
          scheduleCloudSave();
          showToast('Checklist item removed');
        }
      });
    });
  });

  container.querySelectorAll('[data-add-check-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const val = input.value.trim();
      if (!val) return;
      const group = state.checklists.find((g) => g.id === form.dataset.addCheckForm);
      if (group) {
        group.items.push({ id: uid('c'), text: val, done: false });
        renderChecklist();
        scheduleCloudSave();
        showToast('Added to checklist');
      }
    });
  });
}

/**
 * ============================================================================
 * ADD / RENAME CHECKLIST CATEGORY MODAL
 * ============================================================================
 */
export function openChecklistCategoryModal(groupId = null) {
  const state = appStore.state;
  const existing = groupId ? state.checklists.find((g) => g.id === groupId) : null;
  const inp = 'w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40';

  openModal({
    title: existing ? 'Rename Checklist Category' : 'Add New Checklist Category',
    bodyHtml: `
      <div class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-white/60 mb-1">Category Name</label>
          <input id="catTitleInput" placeholder="e.g. Packing List, Baby Essentials, Road Trip Snacks" class="${inp}" value="${esc(existing ? existing.title : '')}" />
        </div>
        ${!existing ? `
          <div>
            <label class="block text-xs font-semibold text-white/60 mb-1">First Item <span class="text-white/40 font-normal">(Optional)</span></label>
            <input id="catFirstItemInput" placeholder="e.g. Sunglasses & sunscreen" class="${inp}" />
          </div>
        ` : ''}
      </div>
    `,
    footerButtons: [
      { label: 'Cancel', onClick: closeModal },
      {
        label: existing ? 'Save Name' : 'Add Category',
        variant: 'primary',
        onClick: () => {
          const title = document.getElementById('catTitleInput').value.trim();
          if (!title) return showToast('Please enter a category name', 'error');

          if (existing) {
            existing.title = title;
            showToast('Category renamed');
          } else {
            const firstItemText = document.getElementById('catFirstItemInput')?.value.trim() || '';
            const items = firstItemText ? [{ id: uid('c'), text: firstItemText, done: false }] : [];
            state.checklists.push({ id: uid('cat'), title, items });
            showToast(`Added "${title}" category`);
          }

          closeModal();
          renderChecklist();
          scheduleCloudSave();
        }
      }
    ]
  });

  setTimeout(() => {
    const inputEl = document.getElementById('catTitleInput');
    if (inputEl) inputEl.focus();
  }, 100);
}

/**
 * ============================================================================
 * EDIT CHECKLIST ITEM MODAL (TEXT, CATEGORY & COMPLETION STATUS)
 * ============================================================================
 */
export function openChecklistItemModal(groupId, itemId) {
  const state = appStore.state;
  const group = state.checklists.find((g) => g.id === groupId);
  const item = group?.items.find((i) => i.id === itemId);
  if (!group || !item) return;

  const inp = 'w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition-all';
  const categoryOptionsHtml = state.checklists
    .map((g) => `<option value="${esc(g.id)}" class="bg-slate-900" ${g.id === group.id ? 'selected' : ''}>${esc(g.title)}</option>`)
    .join('');

  const saveChecklistItem = () => {
    const nextText = document.getElementById('chkItemText')?.value.trim() || '';
    if (!nextText) return showToast('Please enter checklist item text', 'error');

    const nextGroupId = document.getElementById('chkItemGroup')?.value || group.id;
    const nextDone = Boolean(document.getElementById('chkItemDone')?.checked);

    item.text = nextText;
    item.done = nextDone;

    if (nextGroupId !== group.id) {
      const targetGroup = state.checklists.find((g) => g.id === nextGroupId);
      if (targetGroup) {
        group.items = group.items.filter((i) => i.id !== item.id);
        targetGroup.items.push(item);
      }
    }

    closeModal();
    renderChecklist();
    scheduleCloudSave();
    showToast('Checklist item updated');
  };

  openModal({
    title: 'Edit Checklist Item',
    bodyHtml: `
      <div class="space-y-3.5">
        <div>
          <label for="chkItemText" class="block text-xs font-semibold text-white/60 mb-1">Checklist Item</label>
          <input id="chkItemText" type="text" placeholder="e.g. Bring phone chargers / power bank" class="${inp}" value="${esc(item.text)}" />
        </div>

        ${state.checklists.length > 1 ? `
          <div>
            <label for="chkItemGroup" class="block text-xs font-semibold text-white/60 mb-1">Checklist Category</label>
            <select id="chkItemGroup" class="${inp}">${categoryOptionsHtml}</select>
          </div>
        ` : ''}

        <label class="flex items-center gap-2.5 cursor-pointer select-none pt-0.5">
          <input id="chkItemDone" type="checkbox" ${item.done ? 'checked' : ''} class="w-4 h-4 rounded accent-sky-400 cursor-pointer" />
          <span class="text-xs font-medium text-white/80">Mark this item as completed</span>
        </label>
      </div>
    `,
    footerButtons: [
      { label: 'Cancel', onClick: closeModal },
      {
        label: 'Save Item',
        variant: 'primary',
        onClick: saveChecklistItem
      }
    ]
  });

  setTimeout(() => {
    const textInp = document.getElementById('chkItemText');
    if (textInp) {
      textInp.focus();
      textInp.select();
      textInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveChecklistItem();
        }
      });
    }
  }, 90);
}