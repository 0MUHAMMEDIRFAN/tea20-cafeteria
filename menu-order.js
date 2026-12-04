(() => {
  const panel = document.querySelector('#order-list');
  const list = panel.querySelector('ul');
  const send = document.querySelector('#send-order');
  const shortcuts = [...document.querySelectorAll('.nav-order, .mobile-order a:last-child')];
  const defaults = shortcuts.map(link => ({href: link.href, label: link.textContent}));
  const dishes = new Map();

  function update() {
    const selected = [...dishes.values()].filter(dish => dish.quantity > 0);
    const total = selected.reduce((sum, dish) => sum + dish.quantity, 0);
    panel.hidden = total === 0;
    shortcuts.forEach((link, i) => {
      link.href = total ? '#order-list' : defaults[i].href;
      link.textContent = total ? 'Your order (' + total + ')' : defaults[i].label;
    });
    const lines = selected.map(dish => dish.quantity + ' × ' + dish.name);
    send.href = 'https://wa.me/971524257842?text=' + encodeURIComponent(
      ['Hi Tea 20! I would like to order:', ...lines, 'Please confirm the total and availability.'].join('\n')
    );
  }

  for (const link of document.querySelectorAll('.menu-directory .pick-grid li > a')) {
    const name = link.firstChild.textContent.trim();
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'dish-add';
    add.textContent = '+ Add';
    add.setAttribute('aria-label', 'Add ' + name + ' to order');
    link.after(add);
    const row = document.createElement('li');
    const label = document.createElement('span');
    const less = document.createElement('button');
    less.type = 'button';
    less.textContent = '−';
    less.setAttribute('aria-label', 'Remove one ' + name);
    const more = document.createElement('button');
    more.type = 'button';
    more.textContent = '+';
    more.setAttribute('aria-label', 'Add one more ' + name);
    row.append(label, less, more);
    const dish = {name, quantity: 0};
    dishes.set(name, dish);

    function change(delta) {
      dish.quantity = Math.max(0, dish.quantity + delta);
      label.textContent = dish.quantity + ' × ' + name;
      add.textContent = dish.quantity ? '+ Add (' + dish.quantity + ')' : '+ Add';
      add.setAttribute('aria-label', 'Add ' + name + ' to order. Selected: ' + dish.quantity);
      if (dish.quantity && !row.isConnected) list.append(row);
      if (!dish.quantity) {
        row.remove();
        (list.querySelector('button') || document.querySelector('#dish-search')).focus();
      }
      update();
    }
    add.addEventListener('click', () => change(1));
    more.addEventListener('click', () => change(1));
    less.addEventListener('click', () => change(-1));
  }
})();