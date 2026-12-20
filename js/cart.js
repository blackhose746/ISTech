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

// The rest of the file is for the cart page.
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

function validateBooking(form) {
  const fields = form.elements;
  const error = byId('form-error');
  error.textContent = '';
  form.querySelectorAll('[aria-invalid]').forEach(input => {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  });
  const problems = [
    [fields.student, fields.student.value.trim().length < 2, 'Please enter your full name.'],
    [fields.email, !fields.email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value), 'Please enter a valid email address.'],
    [fields.registration, !/^\d{9}$/.test(fields.registration.value), 'Enter the nine digits of your registration number.'],
    [fields.department, !fields.department.value, 'Choose your department.']
  ];
  for (const [input, invalid, message] of problems) {
    if (invalid) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', 'form-error');
      error.textContent = message;
      (input.closest('.form-row') || input.closest('label')).after(error);
      input.focus();
      input.scrollIntoView({block: 'center'});
      return false;
    }
  }
  return true;
}

function confirmBooking(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const cart = getCart();
  if (!cart.length || !isBooking) return renderCart();
  if (!validateBooking(form)) return;

  // The reference and receipt only exist on screen. No customer details are stored.
  const ref = 'IST-' + Date.now().toString(36).slice(-6).toUpperCase();
  const total = priceText(cartTotal(cart));
  byId('cart-title').textContent = 'Booking confirmed';
  byId('cart-step').textContent = 'Confirmation';
  byId('checkout').hidden = true;
  const receipt = byId('receipt');
  receipt.innerHTML = `<span class="tick">${icon('check')}</span>
    <h2>Demo booking ${ref}</h2>
    <p>Campus pickup · IST Islamabad</p>
    <div class="receipt-list">${reviewLines(cart)}</div>
    <div class="summary-line total"><span>Pay on collection</span><strong>${total}</strong></div>
    <p>This is a simulation. No order was sent and no payment was taken. Print this page to keep a copy before you leave.</p>
    <div class="receipt-actions">
      <button class="button" id="print-booking">${icon('print')} Print booking</button>
      <a class="secondary" href="products.html">Back to products</a>
    </div>`;
  receipt.hidden = false;
  byId('print-booking').onclick = () => window.print();
  form.reset();
  isBooking = false;
  setCart([]);
  window.scrollTo(0, 0);
}

if (page === 'cart') {
  byId('items').onclick = changeItem;
  byId('proceed').onclick = () => {
    isBooking = true;
    renderCart();
    window.scrollTo(0, 0);
  };
  byId('edit-cart').onclick = () => {
    isBooking = false;
    renderCart();
    window.scrollTo(0, 0);
  };
  byId('booking').onsubmit = confirmBooking;
  byId('booking').oninput = event => {
    if (event.target.hasAttribute('aria-invalid')) {
      event.target.removeAttribute('aria-invalid');
      event.target.removeAttribute('aria-describedby');
      byId('form-error').textContent = '';
    }
  };
  window.addEventListener('storage', event => {
    if (event.key === 'istechCart' && byId('receipt').hidden) renderCart();
  });
  window.addEventListener('pageshow', () => {
    if (byId('receipt').hidden || getCart().length) renderCart();
  });
  renderCart();
}
