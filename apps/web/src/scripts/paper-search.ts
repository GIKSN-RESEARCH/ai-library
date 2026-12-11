export interface PaperSearchEntry {
  id: string;
  topic: string;
  text: string;
}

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
  let selectedTopic = 'all';

  const normalise = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  const entries = paperIndex.map((entry) => ({ ...entry, text: normalise(entry.text) }));

  const update = () => {
    const query = input.value.trim();
    const terms = normalise(query).split(/\s+/).filter(Boolean);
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

  input.addEventListener('input', update);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update();
    jumpToResults();
  });

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || event.defaultPrevented || event.button !== 0) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const trigger = event.target.closest<HTMLElement>('[data-paper-topic]');
    const topic = trigger?.dataset.paperTopic;
    if (!topic || !topicNames.has(topic)) return;

    event.preventDefault();
    selectedTopic = topic;
    for (const button of topicButtons) button.setAttribute('aria-pressed', String(button.dataset.paperTopic === topic));
    update();
    jumpToResults();
  });

  update();
  tabs.hidden = false;
  form.hidden = false;
}
