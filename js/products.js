// Both catalogue views share this file and the same filter settings.
const isTable = page === 'pricelist';
const params = new URLSearchParams(location.search);
const savedOnly = params.get('saved') === '1';
let dept = Object.hasOwn(departments, params.get('dept')) ? params.get('dept') : '';
const category = byId('category');
const sort = byId('sort');
const results = byId('results');
const tabs = document.querySelectorAll('[data-dept]');

query.value = (params.get('q') || '').slice(0, 80);
category.value = params.get('category') || '';
sort.value = params.get('sort') || '';
if (category.selectedIndex < 0) category.value = '';
if (sort.selectedIndex < 0) sort.value = '';

function tableRow(p) {
  return `<tr>
    <th scope="row"><button class="line-product" data-view="${p.id}" aria-haspopup="dialog">
      <img src="${photo(p)}" alt="" loading="lazy" width="45" height="45"> ${p.name}
    </button></th>
    <td>${p.department}</td>
    <td>${p.spec}</td>
    <td>${stockLabel(p)}</td>
    <td class="numeric">${p.price.toLocaleString('en-US')}</td>
    <td class="numeric"><button class="add" data-add="${p.id}" aria-label="Add ${p.name} to cart">${icon('plus')}</button></td>
  </tr>`;
}

function saveFilters() {
  const settings = new URLSearchParams();
  if (savedOnly) settings.set('saved', '1');
  if (dept) settings.set('dept', dept);
  if (category.value) settings.set('category', category.value);
  if (query.value.trim()) settings.set('q', query.value.trim());
  if (sort.value) settings.set('sort', sort.value);
  const suffix = settings.size ? '?' + settings : '';
  byId('switch-view').href = (isTable ? 'products' : 'pricelist') + '.html' + suffix;
  // Some browsers disallow updating the URL of a file opened from disk.
  try { history.replaceState(null, '', page + '.html' + suffix); } catch {}
}

function renderProducts() {
  let list = searchProducts(products, query.value);
  const saved = getSaved();
  if (savedOnly) list = list.filter(p => saved.includes(p.id));
  if (dept) list = list.filter(p => p.department === dept);
  if (category.value) list = list.filter(p => p.category === category.value);
  if (sort.value === 'low') list.sort((a, b) => a.price - b.price);
  if (sort.value === 'high') list.sort((a, b) => b.price - a.price);
  if (sort.value === 'name') list.sort((a, b) => a.name.localeCompare(b.name));

  const defaultTitle = isTable ? 'Price list' : 'All products';
  byId('catalog-title').textContent = savedOnly ? 'Saved products' : defaultTitle;
  byId('crumb-name').textContent = savedOnly ? 'Saved products' : (isTable ? 'Price list' : 'Products');
  byId('saved-link').toggleAttribute('data-active', savedOnly);
  tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.dept === dept)));
  const count = list.length + (list.length === 1 ? ' product' : ' products');
  const term = query.value.trim();
  byId('result-count').textContent = count + (dept ? ' in ' + departments[dept] : '') + (term ? ' for “' + term + '”' : '');
  byId('reset').hidden = !list.length || !(dept || term || category.value || sort.value);
  results.innerHTML = list.map(isTable ? tableRow : productCard).join('');
  if (isTable) byId('price-box').hidden = !list.length;

  const empty = byId('empty-catalog');
  empty.hidden = list.length > 0;
  if (!list.length) {
    if (savedOnly && !saved.length) {
      empty.innerHTML = `<span data-icon="heart">${icon('heart')}</span>
        <h2>No saved products yet</h2>
        <p>Tap the heart on any part to keep it here on this device.</p>
        <a class="button" href="products.html">Browse products</a>`;
    } else {
      empty.innerHTML = `<span data-icon="search">${icon('search')}</span>
        <h2>No matching parts</h2><p>Try a different name or department.</p>
        <button class="secondary" id="clear-empty">Clear filters</button>`;
      byId('clear-empty').onclick = clearFilters;
    }
  }
  showSaved();
  saveFilters();
}

function clearFilters() {
  dept = '';
  query.value = '';
  category.value = '';
  sort.value = '';
  renderProducts();
}

tabs.forEach(tab => {
  tab.onclick = () => {
    dept = tab.dataset.dept;
    renderProducts();
  };
});
siteSearch.onsubmit = event => {
  event.preventDefault();
  renderProducts();
  query.blur();
  window.scrollTo(0, 0);
};
query.addEventListener('input', () => {
  renderProducts();
  window.scrollTo(0, 0);
});
category.onchange = renderProducts;
sort.onchange = renderProducts;
byId('reset').onclick = clearFilters;
if (isTable) byId('print').onclick = () => window.print();
document.addEventListener('savedchanged', () => { if (savedOnly) renderProducts(); });
window.addEventListener('pageshow', renderProducts);
window.addEventListener('storage', () => { if (savedOnly) renderProducts(); });
renderProducts();
