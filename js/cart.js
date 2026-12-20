diff --git a/js/cart.js b/js/cart.js
new file mode 100644
index 0000000..16d5e00
--- /dev/null
+++ b/js/cart.js
@@ -0,0 +1,50 @@
+// Cart data travels between pages as a short list of { id, qty } pairs.
+// Always look up prices from data.js, never from the browser's saved copy.
+function getCart() {
+  return readList('istechCart').filter(row => row && findProduct(row.id) &&
+    Number.isInteger(row.qty) && row.qty > 0 && row.qty <= 99);
+}
+
+function itemCount(cart) {
+  return cart.reduce((sum, row) => sum + row.qty, 0);
+}
+
+function cartTotal(cart) {
+  return cart.reduce((sum, row) => sum + findProduct(row.id).price * row.qty, 0);
+}
+
+function showCount() {
+  const count = itemCount(getCart());
+  byId('cart-count').textContent = count;
+  byId('cart-link').setAttribute('aria-label', 'Cart, ' + count + (count === 1 ? ' item' : ' items'));
+}
+
+function setCart(cart) {
+  saveList('istechCart', cart);
+  showCount();
+}
+
+function addToCart(id, quantity = 1, announce = true) {
+  const product = findProduct(id);
+  if (!product || !Number.isInteger(quantity) || quantity <= 0) return;
+  const cart = getCart();
+  const row = cart.find(item => item.id === id);
+  const newQty = (row ? row.qty : 0) + quantity;
+  if (newQty > 99) {
+    notify('The maximum is 99 per product.', pages + 'cart.html', 'View cart');
+    return;
+  }
+  if (row) row.qty = newQty;
+  else cart.push({id, qty: quantity});
+  setCart(cart);
+  if (page === 'cart') renderCart();
+  if (announce) {
+    const message = (quantity > 1 ? quantity + ' × ' : '') + product.name + ' added to cart';
+    notify(message, pages + 'cart.html', 'View cart');
+  }
+}
+
+showCount();
+window.addEventListener('pageshow', showCount);
+window.addEventListener('storage', showCount);
+
