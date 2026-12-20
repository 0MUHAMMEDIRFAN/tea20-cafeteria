const searchPanel = document.querySelector('.menu-search');
const searchInput = document.querySelector('#dish-search');
const clearButton = document.querySelector('#clear-dish-search');
const resultStatus = document.querySelector('#dish-results');

function normalize(text) {
  return text.toLowerCase().replace(/parath?a|parotta/g, 'poratta').replace(/(\d)pcs\b/g, '$1 pcs').replace(/[^a-z0-9]+/g, ' ').trim();
}

let selectedCategory = null;

const categories = [...document.querySelectorAll('.menu-directory .pick-grid section')].map(section => ({
  section,
  button: document.createElement('button'),
  items: [...section.querySelectorAll('li')].map(element => ({
    element,
    keywords: normalize(section.querySelector('h2').textContent + ' ' + element.textContent)
  }))
}));

function updateResults() {
  const query = normalize(searchInput.value);
  const terms = query ? query.split(' ') : [];
  let total = 0;

  for (const {section, button, items} of categories) {
    const selected = selectedCategory === section;
    const showCategory = selectedCategory === null || selected;
    button.setAttribute('aria-pressed', String(selected));
    let hasMatches = false;
    for (const {element, keywords} of items) {
      const matches = showCategory && terms.every(term => /^\d+$/.test(term)
        ? element.dataset.number === term
        : keywords.includes(term));
      element.hidden = !matches;
      if (matches) {
        total += 1;
        hasMatches = true;
      }
    }
    section.hidden = !hasMatches;
  }

  clearButton.hidden = !searchInput.value;
  resultStatus.textContent = total
    ? total + (total === 1 ? ' item' : ' items')
    : 'No dishes found. Try another name or clear the search.';
}

for (const {section, button} of categories) {
  const link = document.querySelector('.menu-jump a[href="#' + section.id + '"]');
  button.type = 'button';
  button.textContent = link.textContent;
  button.setAttribute('aria-controls', section.id);
  button.addEventListener('click', () => {
    selectedCategory = selectedCategory === section ? null : section;
    updateResults();
  });
  link.replaceWith(button);
}

searchPanel.hidden = false;
searchInput.addEventListener('input', updateResults);
clearButton.addEventListener('click', () => {
  if (categories.every(({section}) => section.hidden)) selectedCategory = null;
  searchInput.value = '';
  updateResults();
  searchInput.focus();
});
updateResults();
