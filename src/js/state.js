/* ============================================================
   BREW & BLOOM — Non-Sensitive Demo State Store
   Privacy-by-design:
   - Strictly NO personal information, emails, names, or passwords stored.
   - Uses sessionStorage only for anonymous product IDs & quantities
     so the cart resets cleanly when the browser tab closes.
   ============================================================ */

const STORAGE_KEY = 'brew_bloom_demo_session_v1';

const defaultState = {
  cart: [], // [{ id, size, qty }]
  wishlist: [], // [id]
  category: 'all',
  search: '',
};

function readSession() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { cart: [], wishlist: [] };
    const parsed = JSON.parse(raw);
    return {
      cart: Array.isArray(parsed.cart) ? parsed.cart.filter(isValidCartEntry) : [],
      wishlist: Array.isArray(parsed.wishlist)
        ? parsed.wishlist.filter((id) => typeof id === 'string')
        : [],
    };
  } catch {
    return { cart: [], wishlist: [] };
  }
}

function isValidCartEntry(item) {
  return (
    item &&
    typeof item.id === 'string' &&
    typeof item.size === 'string' &&
    typeof item.qty === 'number' &&
    item.qty > 0 &&
    item.qty <= 99
  );
}

function persistSession(state) {
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        cart: state.cart,
        wishlist: state.wishlist,
      })
    );
  } catch {
    // Graceful fallback to pure in-memory state if sessionStorage is disabled
  }
}

const saved = readSession();

export const store = {
  ...defaultState,
  cart: saved.cart,
  wishlist: saved.wishlist,
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  persistSession(store);
  listeners.forEach((fn) => fn(store));
}

export function addToCart(id, size = 'Regular', qty = 1) {
  const existing = store.cart.find((item) => item.id === id && item.size === size);
  if (existing) {
    existing.qty = Math.min(99, existing.qty + qty);
  } else {
    store.cart.push({ id, size, qty: Math.min(99, qty) });
  }
  notify();
}

export function updateCartQty(id, size, delta) {
  const idx = store.cart.findIndex((item) => item.id === id && item.size === size);
  if (idx === -1) return;
  const nextQty = store.cart[idx].qty + delta;
  if (nextQty <= 0) {
    store.cart.splice(idx, 1);
  } else {
    store.cart[idx].qty = Math.min(99, nextQty);
  }
  notify();
}

export function removeFromCart(id, size) {
  store.cart = store.cart.filter((item) => !(item.id === id && item.size === size));
  notify();
}

export function clearCart() {
  store.cart = [];
  notify();
}

export function toggleWishlist(id) {
  const exists = store.wishlist.includes(id);
  if (exists) {
    store.wishlist = store.wishlist.filter((w) => w !== id);
  } else {
    store.wishlist.push(id);
  }
  notify();
  return !exists;
}

export function isWishlisted(id) {
  return store.wishlist.includes(id);
}

export function setCategory(category) {
  store.category = category;
  listeners.forEach((fn) => fn(store));
}

export function setSearch(query) {
  store.search = query;
  listeners.forEach((fn) => fn(store));
}

export function getCartCount() {
  return store.cart.reduce((sum, item) => sum + item.qty, 0);
}
