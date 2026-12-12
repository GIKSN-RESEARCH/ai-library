import { normalisePaperSearch } from './paper-search';

function connectRailSearch() {
  const rail = document.querySelector('[data-paper-rail]');
  const search = rail?.querySelector<HTMLElement>('[data-rail-search]');
  const input = search?.querySelector('input');
  const empty = rail?.querySelector<HTMLElement>('[data-rail-empty]');
  if (!rail || !search || !input || !empty) return;

  const rows = [...rail.querySelectorAll<HTMLLIElement>('[data-rail-item]')].map((row) => ({
    row,
    text: normalisePaperSearch(row.dataset.railItem ?? ''),
  }));

  const filter = () => {
    const terms = normalisePaperSearch(input.value).trim().split(/\s+/).filter(Boolean);
    for (const { row, text } of rows) {
      row.hidden = !terms.every((term) => text.includes(term));
    }
    empty.hidden = rows.some(({ row }) => !row.hidden);
  };

  input.addEventListener('input', filter);
  filter();
  search.hidden = false;
}

function connectDetailTabs() {
  const tabList = document.querySelector<HTMLElement>('[data-detail-tabs]');
  if (!tabList) return;

  const controls = [...tabList.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const pairs = controls.flatMap((button) => {
    const panel = document.getElementById(button.getAttribute('aria-controls') ?? '');
    return panel ? [{ button, panel }] : [];
  });
  if (pairs.length === 0 || pairs.length !== controls.length) return;

  const activate = (selected: number) => {
    for (const [index, { button, panel }] of pairs.entries()) {
      const active = index === selected;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      panel.hidden = !active;
    }
  };

  for (const [index, { button, panel }] of pairs.entries()) {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', button.id);
    panel.querySelector('h2')?.classList.add('visually-hidden');
    panel.tabIndex = 0;
    button.addEventListener('click', () => activate(index));
    button.addEventListener('keydown', (event) => {
      let next: number;
      switch (event.key) {
        case 'ArrowLeft':
          next = (index + pairs.length - 1) % pairs.length;
          break;
        case 'ArrowRight':
          next = (index + 1) % pairs.length;
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = pairs.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      activate(next);
      pairs[next].button.focus();
    });
  }

  activate(0);
  tabList.hidden = false;
}

export function connectPaperPage() {
  connectRailSearch();
  connectDetailTabs();
}
