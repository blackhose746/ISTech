// Shared outline icons. Each path fits a 24 by 24 square.
const paths = {
  heart: 'M20.8 5.2a5.4 5.4 0 0 0-7.7 0L12 6.4l-1.1-1.2a5.45 5.45 0 0 0-7.7 7.7L12 21.4l8.8-8.5a5.4 5.4 0 0 0 0-7.7Z',
  search: 'M17.75 10.5a7.25 7.25 0 1 1-14.5 0 7.25 7.25 0 1 1 14.5 0ZM16 16l5 5',
  cart: 'M2 3h2.5l2.8 12h11.8l2.4-8H6M10 20a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 1 1 2.4 0Zm9 0a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 1 1 2.4 0Z',
  bag: 'M4 7h16l1 14H3L4 7Zm5 2V6a3 3 0 0 1 6 0v3',
  pin: 'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0Zm-5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  package: 'M3 7l9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5M12 12v10M7.5 4.5l9 5',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'm6 6 12 12M18 6 6 18',
  down: 'm6 9 6 6 6-6',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  check: 'm4 12 5 5L20 6',
  trash: 'M3 6h18m-13 0 1-3h6l1 3M5 6l1.3 15h11.4L19 6m-9 4v7m4-7v7',
  print: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M3 4h18v16H3zM3 9h18M3 14h18M10 4v16',
  download: 'M12 3v12m5-5-5 5-5-5M4 16v5h16v-5',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-9 4v-4m0-4v.2',
  filter: 'M4 7h4m4 0h8M4 17h9m4 0h3M8 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm5 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z'
};

function icon(name) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">
    <path d="${paths[name]}"></path></svg>`;
}

document.querySelectorAll('[data-icon]').forEach(el => {
  el.innerHTML = icon(el.dataset.icon);
});
