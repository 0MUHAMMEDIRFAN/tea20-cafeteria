const form = document.querySelector('#order-form');
const items = document.querySelector('#items');
const fulfilment = document.querySelector('#fulfilment');

form.hidden = false;
items.addEventListener('input', () => items.setCustomValidity(''));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const order = items.value.trim();
  if (!order) {
    items.setCustomValidity('Enter at least one item and its quantity.');
    items.reportValidity();
    return;
  }
  const lines = ["Hi Tea 20! I'd like to order:", order];
  if (fulfilment.value === 'Pickup') {
    lines.push('For pickup at the Tea 20 Cafeteria main branch in Al Jurf, Ajman, please.');
  } else if (fulfilment.value) {
    lines.push(fulfilment.value);
  }
  lines.push('Could you confirm availability and the total?');
  const chat = new URL('https://wa.me/971524257842');
  chat.searchParams.set('text', lines.join('\n'));
  window.location.assign(chat.href);
});
