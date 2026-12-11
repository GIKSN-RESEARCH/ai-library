export interface PaperSearchEntry {
  id: string;
  topic: string;
  text: string;
}

export const normalisePaperSearch = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();

export function connectPaperSearch() {
  const tabs = document.querySelector<HTMLElement>('[data-paper-tabs]');
  const form = document.querySelector<HTMLFormElement>('[data-paper-search]');
  const input = form?.querySelector<HTMLInputElement>('input[type="search"]');
  const results = document.getElementById('list');
  const heading = results?.querySelector<HTMLHeadingElement>('h2');
  const list = results?.querySelector<HTMLOListElement>('[data-paper-index]');
  const count = results?.querySelector<HTMLElement>('[data-result-count]');
  const empty = list?.querySelector<HTMLLIElement>('[data-empty-results]');
  const emptyMessage = empty?.querySelector<HTMLElement>('[data-empty-message]');

  if (!tabs || !form || !input || !results || !heading || !list?.dataset.paperIndex || !count || !empty || !emptyMessage) return;

  const paperIndex: PaperSearchEntry[] = JSON.parse(list.dataset.paperIndex);
  const rows = new Map([...list.querySelectorAll<HTMLLIElement>('[data-paper-id]')].map((row) => [row.dataset.paperId, {
    row,
    number: row.querySelector<HTMLElement>('[data-paper-number]'),
  }]));
  const topicButtons = [...tabs.querySelectorAll<HTMLButtonElement>('[data-paper-topic]')];
  const topicNames = new Map(topicButtons.map((button) => [button.dataset.paperTopic, button.textContent.trim()]));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const persistInUrl = form.hasAttribute('data-url-filters');
  let selectedTopic = 'all';

  const entries = paperIndex.map((entry) => ({ ...entry, text: normalisePaperSearch(entry.text) }));

  const selectTopic = (topic: string) => {
    selectedTopic = topicNames.has(topic) ? topic : 'all';
    for (const button of topicButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.paperTopic === selectedTopic));
    }
  };

  const update = () => {
    const query = input.value.trim();
    const terms = normalisePaperSearch(query).split(/\s+/).filter(Boolean);
    let visible = 0;

    for (const entry of entries) {
      const item = rows.get(entry.id);
      if (!item) continue;

      const matchesTopic = selectedTopic === 'all' || entry.topic === selectedTopic;
      item.row.hidden = !matchesTopic || !terms.every((term) => entry.text.includes(term));
      if (item.row.hidden) continue;

      visible += 1;
      if (item.number) item.number.textContent = String(visible).padStart(2, '0');
    }

    const topicName = selectedTopic === 'all' ? '' : topicNames.get(selectedTopic);
    count.textContent = `Showing ${visible} ${visible === 1 ? 'paper' : 'papers'}${topicName ? ` in ${topicName}` : ''}`;
    empty.hidden = visible > 0;
    if (visible === 0) {
      const emptyTopic = topicName ? `No papers in ${topicName}.` : 'No papers are available.';
      emptyMessage.textContent = query ? `No paper matches "${query}".` : emptyTopic;
    }
  };

  const jumpToResults = () => {
    heading.focus({ preventScroll: true });
    results.scrollIntoView({ block: 'start', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  };

  const updateFromControls = () => {
    update();
    if (!persistInUrl) return;

    const url = new URL(window.location.href);
    const query = input.value.trim();

    if (selectedTopic === 'all') url.searchParams.delete('topic');
    else url.searchParams.set('topic', selectedTopic);

    if (query) url.searchParams.set('q', query);
    else url.searchParams.delete('q');

    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
  };

  const restoreFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    selectTopic(params.get('topic')?.trim().toUpperCase() ?? 'all');
    input.value = params.get('q') ?? '';
    update();
  };

  input.addEventListener('input', updateFromControls);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    updateFromControls();
    jumpToResults();
  });

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || event.defaultPrevented || event.button !== 0) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const trigger = event.target.closest<HTMLElement>('[data-paper-topic]');
    const topic = trigger?.dataset.paperTopic;
    if (!topic || !topicNames.has(topic)) return;

    event.preventDefault();
    selectTopic(topic);
    updateFromControls();
    jumpToResults();
  });

  if (persistInUrl) {
    restoreFromUrl();
    window.addEventListener('popstate', restoreFromUrl);
  } else {
    update();
  }
  tabs.hidden = false;
  form.hidden = false;
}
