// Cart data travels between pages as a short list of { id, qty } pairs.
// Always look up prices from data.js, never from the browser's saved copy.
function getCart() {
  return readList('istechCart').filter(row => row && findProduct(row.id) &&
    Number.isInteger(row.qty) && row.qty > 0 && row.qty <= 99);
}

function itemCount(cart) {
  return cart.reduce((sum, row) => sum + row.qty, 0);
}

function cartTotal(cart) {
  return cart.reduce((sum, row) => sum + findProduct(row.id).price * row.qty, 0);
}

function showCount() {
  const count = itemCount(getCart());
  byId('cart-count').textContent = count;
  byId('cart-link').setAttribute('aria-label', 'Cart, ' + count + (count === 1 ? ' item' : ' items'));
}

function setCart(cart) {
  saveList('istechCart', cart);
  showCount();
}

function addToCart(id, quantity = 1, announce = true) {
  const product = findProduct(id);
  if (!product || !Number.isInteger(quantity) || quantity <= 0) return;
  const cart = getCart();
  const row = cart.find(item => item.id === id);
  const newQty = (row ? row.qty : 0) + quantity;
  if (newQty > 99) {
    notify('The maximum is 99 per product.', pages + 'cart.html', 'View cart');
    return;
  }
  if (row) row.qty = newQty;
  else cart.push({id, qty: quantity});
  setCart(cart);
  if (page === 'cart') renderCart();
  if (announce) {
    const message = (quantity > 1 ? quantity + ' × ' : '') + product.name + ' added to cart';
    notify(message, pages + 'cart.html', 'View cart');
  }
}

showCount();
window.addEventListener('pageshow', showCount);
window.addEventListener('storage', showCount);



let isBooking = false;
function cartLine(row) {
  const p = findProduct(row.id);
  return `<article class="cart-item">
    <button class="thumb" data-view="${p.id}" aria-label="View ${p.name}" aria-haspopup="dialog">
      <img src="${photo(p)}" width="100" height="100" alt="">
    </button>
    <div class="cart-name"><h3>${p.name}</h3>
      <span class="spec">${p.spec}</span>
      <span class="unit">${priceText(p.price)} each</span>
    </div>
    ${stepper(p, row.qty)}
    <strong class="line-total">${priceText(row.qty * p.price)}</strong>
    <button class="remove icon-btn" aria-label="Remove ${p.name}" data-remove="${p.id}">${icon('trash')}</button>
  </article>`;
}

function reviewLines(cart) {
  return cart.map(row => {
    const p = findProduct(row.id);
    return `<div class="summary-line"><span>${row.qty} × ${p.name}</span><strong>${priceText(p.price * row.qty)}</strong></div>`;
  }).join('');
}

function renderCart() {
  const cart = getCart();
  if (!cart.length) isBooking = false;
  const count = itemCount(cart);
  const total = priceText(cartTotal(cart));
  byId('receipt').hidden = true;
  byId('form-error').textContent = '';
  byId('cart-step').textContent = isBooking ? 'Booking' : 'Cart';
  byId('cart-title').textContent = isBooking ? 'Book for pickup' : 'Your cart';
  byId('empty-cart').hidden = cart.length > 0;
  byId('checkout').hidden = !cart.length;
  byId('items').hidden = isBooking;
  byId('booking').hidden = !isBooking;
  byId('review-lines').hidden = !isBooking;
  byId('proceed').hidden = isBooking;
  byId('confirm').hidden = !isBooking;
  byId('items').innerHTML = cart.map(cartLine).join('');
  byId('review-lines').innerHTML = reviewLines(cart);
  byId('subtotal-label').textContent = 'Subtotal (' + count + (count === 1 ? ' item)' : ' items)');
  byId('subtotal').textContent = total;
  byId('total').textContent = total;
  showCount();
}

function changeItem(event) {
  const button = event.target.closest('button');
  if (!button) return;
  const cart = getCart();
  if (button.dataset.remove) {
    setCart(cart.filter(row => row.id !== button.dataset.remove));
    renderCart();
    notify('Removed from cart');
  } else if (button.dataset.step) {
    const id = button.closest('[data-quantity]').dataset.quantity;
    const row = cart.find(item => item.id === id);
    if (!row) return renderCart();
    row.qty = Math.min(99, Math.max(1, row.qty + Number(button.dataset.step)));
    setCart(cart);
    renderCart();
    const replacement = document.querySelector(`#items [data-quantity="${id}"] [data-step="${button.dataset.step}"]`);
    if (replacement && !replacement.disabled) replacement.focus({preventScroll: true});
  }
}

if (page === 'cart') {
  byId('items').onclick = changeItem;
  window.addEventListener('pageshow', () => {
    if (byId('receipt').hidden || getCart().length) renderCart();
  });
  renderCart();
}