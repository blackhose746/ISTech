// Featured products are picked from data.js, so labels and prices stay in sync.
const slides = [
  { id: 'ee01', image: 'uno', label: 'Arduino Uno R3' },
  { id: 'ce01', image: 'pi', label: 'Raspberry Pi 4' },
  { id: 'ee05', image: 'sonar', label: 'HC-SR04' }
];
const hero = document.querySelector('.hero');
const part = hero.querySelector('.part');
const tag = hero.querySelector('.part-tag');
const dots = hero.querySelectorAll('.dots button');
let current = 0;

function showSlide(index, animate = true) {
  current = (index + slides.length) % slides.length;
  const slide = slides[current];
  const product = findProduct(slide.id);
  const picture = byId('showcase-image');
  picture.src = 'images/' + slide.image + '.jpg';
  picture.className = slide.image;
  picture.alt = product.name + ' seen from above';
  hero.dataset.slide = current;
  tag.dataset.view = product.id;
  tag.querySelector('strong').textContent = slide.label;
  tag.querySelector('small').textContent = priceText(product.price);
  tag.setAttribute('aria-label', 'View ' + product.name + ', ' + priceText(product.price));
  dots.forEach((dot, i) => {
    if (i === current) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
  if (animate) {
    part.classList.remove('switching');
    requestAnimationFrame(() => part.classList.add('switching'));
  }
}
hero.querySelector('.prev').onclick = () => showSlide(current - 1);
hero.querySelector('.next').onclick = () => showSlide(current + 1);
dots.forEach((button, i) => { button.onclick = () => showSlide(i); });
hero.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') showSlide(current + 1);
  if (event.key === 'ArrowLeft') showSlide(current - 1);
});
let touchStart;
hero.addEventListener('touchstart', event => { touchStart = event.touches[0]; }, {passive: true});
hero.addEventListener('touchend', event => {
  if (!touchStart) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touchStart.clientX;
  const dy = end.clientY - touchStart.clientY;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) showSlide(current + (dx < 0 ? 1 : -1));
  touchStart = null;
});
showSlide(0, false);

const featured = ['ee01', 'me01', 'ce01', 'ae01'];
byId('featured-products').innerHTML = featured.map(id => productCard(findProduct(id))).join('');
showSaved();

const starter = ['ee01', 'ee04', 'ee03', 'ee05'].map(findProduct);
const kitPrice = starter.reduce((sum, product) => sum + product.price, 0);
byId('kit-items').innerHTML = starter.map(p =>
  `<button data-view="${p.id}" aria-haspopup="dialog">
    <img src="${photo(p)}" loading="lazy" alt="" width="80" height="80">${p.name}
  </button>`
).join('');
byId('add-kit').textContent = 'Add all four · ' + priceText(kitPrice);
byId('add-kit').onclick = () => {
  const cart = getCart();
  if (starter.some(p => cart.some(row => row.id === p.id && row.qty === 99))) {
    notify('A part is already at the limit of 99.', 'pages/cart.html', 'View cart');
    return;
  }
  starter.forEach(p => addToCart(p.id, 1, false));
  notify('Added all four parts to your cart', 'pages/cart.html', 'View cart');
};
