const sampler = document.querySelector('#menu-sampler');
const sample = document.querySelector('#menu-sample');
const status = document.querySelector('#menu-status');
const categories = [...document.querySelectorAll('.full-menu .pick-grid ul')];
let previous = [];

function showPicks() {
  const matches = categories.map((category, index) => {
    const items = [...category.children];
    const fresh = items.filter((item) => item !== previous[index]);
    const pool = fresh.length ? fresh : items;
    return pool[Math.floor(Math.random() * pool.length)];
  });
  sample.replaceChildren(...matches.map((item) => item.cloneNode(true)));
  sample.scrollLeft = 0;
  previous = matches;
}

showPicks();
sampler.hidden = false;
document.querySelector('#shuffle-menu').addEventListener('click', () => {
  showPicks();
  status.textContent = 'Showing ' + previous.length + ' new menu picks.';
});
