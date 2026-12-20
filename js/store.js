// Shared browser behaviour. No server or account is needed.
const page = document.body.dataset.page;
const root = page === 'home' ? '' : '../';
const pages = page === 'home' ? 'pages/' : '';
const onCatalog = page === 'products' || page === 'pricelist';
const byId = id => document.getElementById(id);
const modal = byId('details');
const siteSearch = byId('site-search');
const query = byId('query');
const suggestions = byId('suggestions');

// Use URLs relative to the current file, including under a GitHub Pages subfolder.
function photo(p) {
  return root + 'images/products/' + p.id + '.jpg';
}

// Only product ids and quantities are stored. Ignore missing or damaged data.
const memory = {};
function readList(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : [];
  } catch {
    return memory[key] || [];
  }
}

function saveList(key, value) {
  memory[key] = value;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The current page still works in a browser that blocks local storage.
    document.body.dataset.storage = 'blocked';
  }
}

let messageTimer;
function notify(message, link, linkText) {
  const toast = byId('toast');
  toast.replaceChildren();
  const text = document.createElement('span');
  text.textContent = message;
  if (document.body.dataset.storage === 'blocked') text.textContent += ' Enable storage to keep changes.';
  toast.append(text);
  if (link) {
    const action = document.createElement('a');
    action.href = link;
    action.textContent = linkText;
    toast.append(action);
  }
  const dismiss = document.createElement('button');
  dismiss.setAttribute('aria-label', 'Dismiss message');
  dismiss.innerHTML = icon('close');
  dismiss.onclick = () => { toast.hidden = true; };
  toast.append(dismiss);
  toast.hidden = false;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { toast.hidden = true; }, 3700);
}

// Saved products and product cards
function getSaved() {
  return readList('istechSaved').filter(id => findProduct(id));
}

function showSaved() {
  const saved = getSaved();
  byId('saved-link').querySelector('i').hidden = saved.length === 0;
  document.querySelectorAll('[data-save]').forEach(button => {
    const pressed = saved.includes(button.dataset.save);
    const name = findProduct(button.dataset.save).name;
    button.setAttribute('aria-pressed', String(pressed));
    button.setAttribute('aria-label', 'Save ' + name);
    button.title = pressed ? 'Remove from saved' : 'Save for later';
  });
}

function toggleSaved(id) {
  let saved = getSaved();
  const removing = saved.includes(id);
  if (removing) saved = saved.filter(item => item !== id);
  else saved.push(id);
  saveList('istechSaved', saved);
  showSaved();
  if (!modal.open) {
    notify(removing ? 'Removed from saved items' : 'Saved for later', pages + 'products.html?saved=1', 'View saved');
  }
  document.dispatchEvent(new Event('savedchanged'));
}

function stockLabel(p) {
  return p.low ? '<span class="stock low">Low stock</span>' : '<span class="stock">In stock</span>';
}

function saveButton(p) {
  return `<button class="save-btn icon-btn" data-save="${p.id}" aria-label="Save ${p.name}">${icon('heart')}</button>`;
}

function productCard(p) {
  return `<article class="product">
    <button class="product-view" data-view="${p.id}" aria-haspopup="dialog">
      <span class="product-photo"><img src="${photo(p)}" alt="" width="600" height="600" loading="lazy"></span>
      <span class="product-name">${p.name}</span>
      <span class="spec">${p.spec}</span>
    </button>
    ${saveButton(p)}
    <div class="price-line">
      <div><b class="price">${priceText(p.price)}</b>${stockLabel(p)}</div>
      <button class="add" data-add="${p.id}" aria-label="Add ${p.name} to cart">
        ${icon('cart')}<span>Add to cart</span>
      </button>
    </div>
  </article>`;
}

function stepper(p, amount) {
  return `<div class="stepper" data-quantity="${p.id}">
    <button data-step="-1" aria-label="Decrease quantity of ${p.name}" ${amount === 1 ? 'disabled' : ''}>${icon('minus')}</button>
    <output aria-label="Quantity of ${p.name}">${amount}</output>
    <button data-step="1" aria-label="Increase quantity of ${p.name}" ${amount === 99 ? 'disabled' : ''}>${icon('plus')}</button>
  </div>`;
}

// Details are built from the catalogue. Search text and form input never become HTML.
function openProduct(id) {
  const p = findProduct(id);
  if (!p) return;
  suggestions.hidden = true;
  byId('toast').hidden = true;
  modal.innerHTML = `<div class="details-layout">
    <button id="close-dialog" class="icon-btn" aria-label="Close product details" autofocus>${icon('close')}</button>
    <div class="details-image"><img src="${photo(p)}" alt="${p.name}"></div>
    <div class="details-copy">
      <div class="eyebrow">${p.department} · ${p.category}</div>
      <h2 id="product-title">${p.name}</h2>
      <strong>${p.spec}</strong>
      <p>${p.description}</p>
      <span class="price" id="detail-price">${priceText(p.price)}</span>
      ${stockLabel(p)}
      <div class="details-actions">
        ${stepper(p, 1)}
        <button class="button" id="detail-add">Add to cart</button>
        ${saveButton(p)}
      </div>
    </div>
  </div>`;
  showSaved();
  modal.showModal();
  modal.scrollTop = 0;
  byId('close-dialog').onclick = () => modal.close();
  const output = modal.querySelector('output');
  modal.querySelectorAll('[data-step]').forEach(button => {
    button.onclick = () => {
      const amount = Number(output.value) + Number(button.dataset.step);
      output.value = amount;
      modal.querySelector('[data-step="-1"]').disabled = amount <= 1;
      modal.querySelector('[data-step="1"]').disabled = amount >= 99;
      byId('detail-price').textContent = priceText(p.price * amount);
    };
  });
  byId('detail-add').onclick = () => {
    modal.close();
    addToCart(p.id, Number(output.value));
  };
}
modal.addEventListener('click', event => {
  if (event.target === modal) modal.close();
});

// The same actions work on newly filtered items and in the price table.
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.view) openProduct(button.dataset.view);
  if (button.dataset.save) toggleSaved(button.dataset.save);
  if (button.dataset.add) addToCart(button.dataset.add);
});

// Mobile navigation and header search
const menuToggle = byId('menu-toggle');
function setMenu(isOpen) {
  if (String(isOpen) === menuToggle.getAttribute('aria-expanded')) return;
  byId('nav').classList.toggle('open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.innerHTML = icon(isOpen ? 'close' : 'menu');
}
menuToggle.onclick = () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');

function suggest() {
  const term = query.value.trim();
  setMenu(false);
  if (onCatalog || !term) {
    suggestions.hidden = true;
    return;
  }
  const matches = searchProducts(products, term);
  suggestions.innerHTML = matches.slice(0, 4).map(p => `
    <button type="button" data-view="${p.id}" aria-haspopup="dialog">
      <img src="${photo(p)}" alt="">
      <span>${p.name}<small>${priceText(p.price)}</small></span>
    </button>`).join('');
  if (matches.length) {
    suggestions.innerHTML += `<a class="text-link" href="${pages}products.html?q=${encodeURIComponent(term)}">See results (${matches.length})</a>`;
  } else {
    suggestions.innerHTML = '<p>No matches. Try another part name.</p>';
  }
  suggestions.hidden = false;
}
query.addEventListener('input', suggest);
query.addEventListener('focus', suggest);
document.addEventListener('click', event => {
  if (!siteSearch.contains(event.target)) suggestions.hidden = true;
  if (!event.composedPath().includes(menuToggle) && !event.target.closest('#nav')) setMenu(false);
});
siteSearch.addEventListener('focusout', event => {
  if (event.relatedTarget && !siteSearch.contains(event.relatedTarget)) suggestions.hidden = true;
});
document.addEventListener('keydown', event => {
  if (modal.open) return;
  if (event.key === 'Escape') {
    suggestions.hidden = true;
    setMenu(false);
  }
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.target.closest('input, select, textarea')) {
    event.preventDefault();
    query.focus();
  }
});
window.addEventListener('pageshow', showSaved);
window.addEventListener('storage', showSaved);
showSaved();
