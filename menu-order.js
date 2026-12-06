(() => {
  const panel = document.querySelector('#order-list');
  const list = panel.querySelector('ul');
  const send = document.querySelector('#send-order');
  const shortcuts = [...document.querySelectorAll('.nav-order, .mobile-order a:last-child')];
  const defaults = shortcuts.map(link => ({href: link.href, label: link.textContent}));
  const dishes = new Map();

  const method = document.querySelector('#order-method');
  const draftKey = 'tea20-menu-draft-v1';
  let draft;
  try {
    draft = JSON.parse(sessionStorage.getItem(draftKey));
  } catch {
    // Ordering still works when browser storage is unavailable.
  }
  if (['Pickup', 'Delivery'].includes(draft?.method)) method.value = draft.method;

  function update() {
    const selected = [...dishes.values()].filter(dish => dish.quantity > 0);
    const total = selected.reduce((sum, dish) => sum + dish.quantity, 0);
    panel.hidden = total === 0;
    shortcuts.forEach((link, i) => {
      link.href = total ? '#order-list' : defaults[i].href;
      link.textContent = total ? 'Your order (' + total + ')' : defaults[i].label;
    });
    if (!total) method.value = '';
    try {
      if (total) {
        sessionStorage.setItem(draftKey, JSON.stringify({
          quantities: Object.fromEntries(selected.map(dish => [dish.name, dish.quantity])),
          method: method.value
        }));
      } else {
        sessionStorage.removeItem(draftKey);
      }
    } catch {
      // Keep the current order in memory.
    }
    const lines = selected.map(dish => dish.quantity + ' × ' + dish.name);
    if (method.value === 'Pickup') lines.push('For pickup at the Tea 20 Cafeteria main branch in Al Jurf, Ajman, please.');
    if (method.value === 'Delivery') lines.push('Is delivery available to my area?');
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
    label.setAttribute('role', 'status');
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

    function renderQuantity() {
      label.textContent = dish.quantity + ' × ' + name;
      add.textContent = dish.quantity ? '+ Add (' + dish.quantity + ')' : '+ Add';
      add.setAttribute('aria-label', 'Add ' + name + ' to order. Selected: ' + dish.quantity);
      if (dish.quantity && !row.isConnected) list.append(row);
    }

    function change(delta) {
      dish.quantity = Math.max(0, dish.quantity + delta);
      renderQuantity();
      if (!dish.quantity) {
        row.remove();
        (list.querySelector('button') || document.querySelector('#dish-search')).focus();
      }
      update();
    }
    const saved = draft?.quantities?.[name];
    if (Number.isSafeInteger(saved) && saved > 0) {
      dish.quantity = saved;
      renderQuantity();
    }
    add.addEventListener('click', () => change(1));
    more.addEventListener('click', () => change(1));
    less.addEventListener('click', () => change(-1));
  }
  method.addEventListener('change', update);
  update();
})();