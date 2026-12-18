// Search + tag + optional language filter for card lists. Markup contract, inside any [data-filter-root]:
//   [data-filter-input]           search box
//   [data-filter-chip="<tag>"]    tag buttons ("all" resets), with aria-pressed
//   [data-filter-lang="<lang>"]   optional language buttons ("all" | "en" | "id"), with aria-pressed
//   [data-filter-card]            cards carrying lowercase data-title / data-summary / data-tags (comma-separated) and optional data-lang
//   [data-filter-count]           optional label updated to [COUNT:n]
//   [data-filter-status]          optional visually hidden role="status" element, announces "n results"
//   [data-filter-empty]           optional "No matches" element, shown when nothing matches

for (const root of document.querySelectorAll<HTMLElement>('[data-filter-root]')) {
  const input = root.querySelector<HTMLInputElement>('[data-filter-input]');
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-filter-card]'));
  const chips = Array.from(root.querySelectorAll<HTMLElement>('[data-filter-chip]'));
  const langButtons = Array.from(root.querySelectorAll<HTMLElement>('[data-filter-lang]'));
  const count = root.querySelector<HTMLElement>('[data-filter-count]');
  const status = root.querySelector<HTMLElement>('[data-filter-status]');
  const empty = root.querySelector<HTMLElement>('[data-filter-empty]');
  let activeTag = 'all';
  let activeLang = 'all';

  const apply = () => {
    const q = (input?.value ?? '').trim().toLowerCase();
    let visible = 0;
    for (const card of cards) {
      const { title = '', summary = '', tags = '', lang = 'en' } = card.dataset;
      const tagList = tags.split(',').filter(Boolean);
      const matchesLang = activeLang === 'all' || lang.toLowerCase() === activeLang;
      const matchesTag = activeTag === 'all' || tagList.includes(activeTag);
      const matchesQuery =
        !q || title.includes(q) || summary.includes(q) || tagList.some((t) => t.includes(q));
      const show = matchesLang && matchesTag && matchesQuery;
      card.style.display = show ? 'flex' : 'none';
      if (show) visible++;
    }
    if (count) count.textContent = `[COUNT:${visible}]`;
    if (status) status.textContent = `${visible} ${visible === 1 ? 'result' : 'results'}`;
    if (empty) empty.hidden = visible > 0;
  };

  const selectChip = (target: HTMLElement) => {
    for (const c of chips) {
      c.classList.toggle('active', c === target);
      c.setAttribute('aria-pressed', String(c === target));
    }
    activeTag = (target.dataset.filterChip ?? 'all').toLowerCase();
    apply();
  };

  input?.addEventListener('input', apply);

  for (const chip of chips) {
    chip.addEventListener('click', () => selectChip(chip));
  }

  for (const btn of langButtons) {
    btn.addEventListener('click', () => {
      for (const b of langButtons) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      }
      activeLang = (btn.dataset.filterLang ?? 'all').toLowerCase();
      apply();
    });
  }

  // Activate a matching tag chip when navigating from homepage theme links (/blog#<tag>)
  const initialHash = decodeURIComponent(window.location.hash.replace(/^#/, '')).trim().toLowerCase();
  if (initialHash) {
    const matchingChip = chips.find((c) => (c.dataset.filterChip ?? '').toLowerCase() === initialHash);
    if (matchingChip) {
      selectChip(matchingChip);
    } else if (input) {
      input.value = initialHash;
      apply();
    }
  }
}
