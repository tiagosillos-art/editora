const library = document.querySelector('.library');
const heading = document.querySelector('#shelves-title');
const search = document.querySelector('#book-search');
const subjectSelect = document.querySelector('#subject-select');
const sortSelect = document.querySelector('#sort-select');
const clearSearch = document.querySelector('#clear-search');
const status = document.querySelector('#library-status');
const empty = document.querySelector('#empty');
const topicLinks = [...document.querySelectorAll('.topics [data-topic]')];
const artFilters = document.querySelector('.art-filters');
const artButtons = [...artFilters.querySelectorAll('button')];
const collator = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const featuredLimit = 6;
let subject = '';
let collection = '';
let collectionLabel = '';
let showComplete = false;

function normalize(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
}

const shelves = Array.from(library.querySelectorAll('.shelf'), section => {
  const list = section.querySelector('.books');
  const entries = Array.from(list.querySelectorAll('.book'), book => ({
    book,
    title: book.querySelector('.book-title').textContent,
    series: book.dataset.series,
    text: normalize(`${book.textContent} ${section.querySelector('h3').textContent} ${book.dataset.series}`),
  }));
  return {
    section,
    list,
    entries,
    ordered: entries,
    name: section.querySelector('h3').textContent,
    toggle: section.querySelector('.more'),
    expanded: false,
  };
});
const subjectNames = new Map(shelves.map(shelf => [shelf.section.id, shelf.name]));

function update() {
  const query = search.value.trim();
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const filtered = Boolean(subject || collection || terms.length);
  let found = false;

  for (const shelf of shelves) {
    const subjectMatch = !subject || shelf.section.id === subject;
    const fullShelf = filtered || showComplete || shelf.expanded || sortSelect.value === 'title';
    let matched = false;
    shelf.ordered.forEach(({ book, text, series }, index) => {
      const match = subjectMatch && (!collection || collection === series) && terms.every(term => text.includes(term));
      matched ||= match;
      book.hidden = !match || (!fullShelf && index >= featuredLimit);
    });
    found ||= matched;
    shelf.section.hidden = !matched;
    shelf.toggle.hidden = filtered || showComplete || sortSelect.value === 'title' || shelf.entries.length <= featuredLimit;
    shelf.toggle.setAttribute('aria-expanded', String(shelf.expanded));
    shelf.toggle.textContent = shelf.expanded ? 'Mostrar menos' : 'Ver estante completa';
    shelf.toggle.setAttribute('aria-label', `${shelf.toggle.textContent} · ${shelf.name}`);
  }

  const description = [subjectNames.get(subject), collectionLabel, query && `Busca por “${query}”`].filter(Boolean);
  if (showComplete && !filtered) description.push('Catálogo completo');
  status.hidden = description.length === 0;
  status.textContent = description.join(' · ');
  empty.hidden = found;
  clearSearch.disabled = !filtered && !showComplete && sortSelect.value === 'featured';
  artButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(subject === 'arte' && collection === button.dataset.artSeries));
  });
  topicLinks.forEach(link => {
    const current = (subject && link.dataset.topic === subject) || (showComplete && !subject && link.dataset.topic === 'todos');
    if (current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

function updateOrder() {
  for (const shelf of shelves) {
    shelf.ordered = sortSelect.value === 'title'
      ? [...shelf.entries].sort((a, b) => collator.compare(a.title, b.title))
      : shelf.entries;
    shelf.list.append(...shelf.ordered.map(({ book }) => book));
  }
  update();
}

function goToCatalog() {
  heading.focus({ preventScroll: true });
  library.scrollIntoView({ block: 'start' });
}

const openingSearch = document.querySelector('#opening-search');
const openingQuery = document.querySelector('#opening-query');
openingSearch.addEventListener('submit', event => {
  event.preventDefault();
  subject = '';
  collection = '';
  collectionLabel = '';
  showComplete = false;
  subjectSelect.value = '';
  search.value = openingQuery.value.trim();
  update();
  goToCatalog();
});
openingSearch.hidden = false;

for (const shelf of shelves) {
  shelf.toggle.addEventListener('click', () => {
    shelf.expanded = !shelf.expanded;
    update();
    if (shelf.expanded) shelf.ordered[featuredLimit].book.querySelector('a').focus();
  });
}

search.addEventListener('input', update);
subjectSelect.addEventListener('change', () => {
  subject = subjectSelect.value;
  collection = '';
  collectionLabel = '';
  showComplete = false;
  update();
});
sortSelect.addEventListener('change', updateOrder);
clearSearch.addEventListener('click', () => {
  search.value = '';
  subjectSelect.value = '';
  sortSelect.value = 'featured';
  subject = '';
  collection = '';
  collectionLabel = '';
  showComplete = false;
  updateOrder();
  search.focus();
});

for (const link of document.querySelectorAll('[data-topic]')) {
  link.addEventListener('click', event => {
    event.preventDefault();
    showComplete = link.dataset.topic === 'todos';
    subject = showComplete ? '' : link.dataset.topic;
    subjectSelect.value = subject;
    search.value = '';
    collection = '';
    collectionLabel = '';
    update();
    goToCatalog();
  });
}

for (const button of artButtons) {
  button.addEventListener('click', () => {
    const alreadySelected = subject === 'arte' && collection === button.dataset.artSeries;
    subject = 'arte';
    subjectSelect.value = subject;
    collection = alreadySelected ? '' : button.dataset.artSeries;
    collectionLabel = alreadySelected ? '' : button.textContent;
    search.value = '';
    showComplete = false;
    update();
  });
}

for (const link of document.querySelectorAll('[data-collection]')) {
  link.addEventListener('click', event => {
    event.preventDefault();
    subject = '';
    subjectSelect.value = '';
    collection = link.dataset.collection;
    collectionLabel = link.dataset.label;
    search.value = '';
    showComplete = false;
    update();
    goToCatalog();
  });
}

artFilters.hidden = false;
document.querySelector('.catalog-controls').hidden = false;
update();
