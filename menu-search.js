const searchPanel = document.querySelector('.menu-search');
const searchInput = document.querySelector('#dish-search');
const clearButton = document.querySelector('#clear-dish-search');
const resultStatus = document.querySelector('#dish-results');

function normalize(text) {
  return text.toLowerCase().replace(/parath?a|parotta/g, 'poratta').replace(/[^a-z0-9]+/g, ' ').trim();
}

const categories = [...document.querySelectorAll('.menu-directory .pick-grid section')].map(section => ({
  section,
  jumpLink: document.querySelector('.menu-jump a[href="#' + section.id + '"]'),
  items: [...section.querySelectorAll('li')].map(element => ({
    element,
    keywords: normalize(section.querySelector('h2').textContent + ' ' + element.textContent)
  }))
}));

function updateResults() {
  const query = normalize(searchInput.value);
  const terms = query ? query.split(' ') : [];
  let total = 0;

  for (const {section, jumpLink, items} of categories) {
    let hasMatches = false;
    for (const {element, keywords} of items) {
      const matches = terms.every(term => keywords.includes(term));
      element.hidden = !matches;
      if (matches) {
        total += 1;
        hasMatches = true;
      }
    }
    section.hidden = jumpLink.hidden = !hasMatches;
  }

  clearButton.hidden = !searchInput.value;
  resultStatus.textContent = total
    ? total + (total === 1 ? ' item' : ' items')
    : 'No dishes found. Try another name or clear the search.';
}

searchPanel.hidden = false;
searchInput.addEventListener('input', updateResults);
clearButton.addEventListener('click', () => {
  searchInput.value = '';
  updateResults();
  searchInput.focus();
});
updateResults();
