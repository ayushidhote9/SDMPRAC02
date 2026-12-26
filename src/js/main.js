/* ============================================================
   BREW & BLOOM — Main Interactive Application
   - Responsive navigation & mobile drawer
   - Live menu category filtering & search
   - Product details modal with dynamic INR size pricing
   - Demo shopping cart & wishlist drawers (zero PII stored)
   - Gallery lightbox
   - Contact form & newsletter validation (transparent demo mode)
   - Privacy Policy modal
   - Keyboard Escape handling & accessible ARIA states
   ============================================================ */

import { ALL_PRODUCTS, MENU_ITEMS, SIGNATURE_COLLECTION, REVIEWS, GALLERY_ITEMS, formatINR } from './data.js';
import {
  store,
  subscribe,
  addToCart,
  updateCartQty,
  removeFromCart,
  clearCart,
  toggleWishlist,
  isWishlisted,
  setCategory,
  setSearch,
  getCartCount,
} from './state.js';
import {
  initAnimations,
  animateMenuCards,
  smoothNavigateWithCurtain,
  animateToastIn,
  animateToastOut,
} from './animations.js';

const productMap = new Map(ALL_PRODUCTS.map((p) => [p.id, p]));

let activeModalProductId = null;
let activeModalSizeIndex = 0;
let lastFocusedElement = null;

function init() {
  renderSignatureCollection();
  renderReviews();
  renderGallery();
  renderMenuGrid();
  updateHeaderBadges();
  renderCartDrawer();
  renderWishlistDrawer();
  bindEvents();
  initScrollSpy();
  initAnimations();

  subscribe(() => {
    updateHeaderBadges();
    renderCartDrawer();
    renderWishlistDrawer();
    syncCardWishlistButtons();
  });
}

/* ---------- Icons ---------- */
const HEART_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>
  </svg>
`;

const HEART_FILLED_SVG = `
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>
  </svg>
`;

function roastDotsMarkup(level) {
  return Array.from({ length: 5 }, (_, i) =>
    `<span class="roast-dot ${i < level ? 'is-filled' : ''}" aria-hidden="true"></span>`
  ).join('');
}

/* ---------- Render Menu ---------- */
function getFilteredMenu() {
  const query = store.search.trim().toLowerCase();
  return MENU_ITEMS.filter((item) => {
    const matchCategory = store.category === 'all' || item.category === store.category;
    const matchQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.categoryLabel.toLowerCase().includes(query) ||
      item.tastingNotes.some((n) => n.toLowerCase().includes(query));
    return matchCategory && matchQuery;
  });
}

function renderMenuGrid(shouldAnimate = false) {
  const grid = document.getElementById('menuGrid');
  if (!grid) return;
  const items = getFilteredMenu();

  if (!items.length) {
    grid.innerHTML = `
      <div class="menu-empty">
        <p class="heading-md" style="color: var(--cream); margin-bottom: 0.5rem;">No coffees matched your search.</p>
        <p style="margin-bottom: 1.25rem;">Try searching for <em>espresso</em>, <em>caramel</em>, <em>iced</em>, or clear your filter.</p>
        <button type="button" class="btn btn--primary btn--sm" data-action="reset-filters">Show Full Menu</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = items
    .map((item) => {
      const saved = isWishlisted(item.id);
      return `
      <article class="coffee-card" data-id="${item.id}">
        <div class="coffee-card__media" data-action="open-product" data-id="${item.id}" role="button" tabindex="0" aria-label="View details for ${item.name}">
          <img src="${item.image}" alt="${item.alt}" loading="lazy" width="800" height="600" />
          <span class="coffee-card__badge">${item.badge}</span>
          <button
            type="button"
            class="coffee-card__wish ${saved ? 'is-saved' : ''}"
            data-action="toggle-wish"
            data-id="${item.id}"
            aria-label="${saved ? 'Remove' : 'Save'} ${item.name} ${saved ? 'from' : 'to'} wishlist"
            aria-pressed="${saved}"
          >
            ${saved ? HEART_FILLED_SVG : HEART_SVG}
          </button>
          <span class="coffee-card__quick">Quick View</span>
        </div>
        <div class="coffee-card__body">
          <div class="coffee-card__meta">
            <h3 class="coffee-card__title" data-action="open-product" data-id="${item.id}">${item.name}</h3>
            <span class="coffee-card__price">${formatINR(item.price)}</span>
          </div>
          <p class="coffee-card__desc">${item.description}</p>
          <div class="coffee-card__notes">
            ${item.tastingNotes.map((note) => `<span class="note-chip">${note}</span>`).join('')}
          </div>
          <div class="coffee-card__footer">
            <div class="roast-dots" title="${item.roastLabel}">
              ${roastDotsMarkup(item.roastLevel)}
              <span style="margin-left:0.35rem">${item.roastLabel}</span>
            </div>
            <button type="button" class="btn btn--primary btn--sm" data-action="quick-add" data-id="${item.id}">
              + Add
            </button>
          </div>
        </div>
      </article>
    `;
    })
    .join('');

  if (shouldAnimate) {
    animateMenuCards();
  }
}

/* ---------- Render Signature Collection ---------- */
function renderSignatureCollection() {
  const container = document.getElementById('collectionList');
  if (!container) return;

  container.innerHTML = SIGNATURE_COLLECTION.map(
    (item) => `
      <article class="blend-card stagger-item">
        <div class="blend-card__img">
          <img src="${item.image}" alt="${item.alt}" loading="lazy" width="320" height="320" />
        </div>
        <div class="blend-card__info">
          <span style="font-size:0.68rem;letter-spacing:0.16em;text-transform:uppercase;color:var(--copper);font-weight:700;">${item.badge}</span>
          <h3>${item.name}</h3>
          <p>${item.description}</p>
          <div class="blend-card__bottom">
            <span class="blend-card__price">${formatINR(item.price)}</span>
            <div style="display:flex;gap:0.5rem;">
              <button type="button" class="btn btn--outline-dark btn--sm" data-action="open-product" data-id="${item.id}">Details</button>
              <button type="button" class="btn btn--dark btn--sm" data-action="quick-add" data-id="${item.id}">+ Add</button>
            </div>
          </div>
        </div>
      </article>
    `
  ).join('');
}

/* ---------- Render Reviews ---------- */
function renderReviews() {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;

  grid.innerHTML = REVIEWS.map(
    (rev) => `
      <article class="review-card stagger-item">
        <div>
          <div class="review-card__stars" aria-label="${rev.rating} out of 5 stars">${'★'.repeat(rev.rating)}</div>
          <p class="review-card__quote" style="margin-top:1rem;">“${rev.quote}”</p>
        </div>
        <div class="review-card__author">
          <div class="review-card__avatar" aria-hidden="true">${rev.initials}</div>
          <div>
            <div class="review-card__name">${rev.name}</div>
            <div class="review-card__meta">${rev.meta}</div>
          </div>
        </div>
      </article>
    `
  ).join('');
}

/* ---------- Render Gallery ---------- */
function renderGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  grid.innerHTML = GALLERY_ITEMS.map(
    (item, idx) => `
      <button
        type="button"
        class="gallery-item ${item.className} stagger-item"
        data-action="open-lightbox"
        data-index="${idx}"
        aria-label="Open gallery image: ${item.title}"
      >
        <img src="${item.src}" alt="${item.alt}" loading="lazy" />
        <span class="gallery-item__overlay">
          <span class="gallery-item__tag">${item.tag}</span>
          <span class="gallery-item__title">${item.title}</span>
        </span>
      </button>
    `
  ).join('');
}

/* ---------- Header Badges & Wishlist Sync ---------- */
function updateHeaderBadges() {
  const cartCount = getCartCount();
  const wishCount = store.wishlist.length;

  const cartBadge = document.getElementById('cartBadge');
  const wishBadge = document.getElementById('wishBadge');

  if (cartBadge) {
    cartBadge.textContent = String(cartCount);
    cartBadge.hidden = cartCount === 0;
  }
  if (wishBadge) {
    wishBadge.textContent = String(wishCount);
    wishBadge.hidden = wishCount === 0;
  }
}

function syncCardWishlistButtons() {
  document.querySelectorAll('[data-action="toggle-wish"]').forEach((btn) => {
    const id = btn.dataset.id;
    const saved = isWishlisted(id);
    btn.classList.toggle('is-saved', saved);
    btn.setAttribute('aria-pressed', String(saved));
    btn.innerHTML = saved ? HEART_FILLED_SVG : HEART_SVG;
  });

  if (activeModalProductId) {
    const modalWish = document.getElementById('modalWishBtn');
    if (modalWish) {
      const saved = isWishlisted(activeModalProductId);
      modalWish.textContent = saved ? '♥ Saved in Wishlist' : '♡ Save to Wishlist';
      modalWish.setAttribute('aria-pressed', String(saved));
    }
  }
}

/* ---------- Product Details Modal ---------- */
function openProductModal(productId) {
  const product = productMap.get(productId);
  if (!product) return;

  activeModalProductId = productId;
  activeModalSizeIndex = product.sizes.findIndex((s) => s.delta === 0);
  if (activeModalSizeIndex < 0) activeModalSizeIndex = 0;

  const backdrop = document.getElementById('productModal');
  if (!backdrop) return;

  document.getElementById('modalImg').src = product.image;
  document.getElementById('modalImg').alt = product.alt;
  document.getElementById('modalBadge').textContent = product.badge;
  document.getElementById('modalTitle').textContent = product.name;
  document.getElementById('modalDesc').textContent = product.description;
  document.getElementById('modalOrigin').textContent = product.origin;
  document.getElementById('modalBrew').textContent = product.brewMethod;
  document.getElementById('modalRoast').textContent = product.roastLabel;
  document.getElementById('modalServe').textContent = product.serveTemp;

  const notesWrap = document.getElementById('modalNotes');
  notesWrap.innerHTML = product.tastingNotes
    .map((n) => `<span class="note-chip">${n}</span>`)
    .join('');

  renderModalSizes(product);
  syncCardWishlistButtons();
  openOverlay(backdrop);
}

function renderModalSizes(product) {
  const sizeWrap = document.getElementById('modalSizes');
  const priceEl = document.getElementById('modalPrice');
  if (!sizeWrap || !priceEl) return;

  sizeWrap.innerHTML = product.sizes
    .map((s, idx) => {
      const unitPrice = product.price + s.delta;
      return `
        <button
          type="button"
          class="size-pill ${idx === activeModalSizeIndex ? 'is-active' : ''}"
          data-size-index="${idx}"
          aria-pressed="${idx === activeModalSizeIndex}"
        >
          ${s.label} · ${formatINR(unitPrice)}
        </button>
      `;
    })
    .join('');

  const chosen = product.sizes[activeModalSizeIndex];
  priceEl.textContent = formatINR(product.price + chosen.delta);
}

/* ---------- Cart & Wishlist Drawers ---------- */
function getItemUnitPrice(id, sizeLabel) {
  const product = productMap.get(id);
  if (!product) return 0;
  const size = product.sizes.find((s) => s.label === sizeLabel);
  return product.price + (size ? size.delta : 0);
}

function renderCartDrawer() {
  const body = document.getElementById('cartBody');
  const footer = document.getElementById('cartFooter');
  if (!body || !footer) return;

  if (!store.cart.length) {
    body.innerHTML = `
      <div class="drawer__empty">
        <span style="font-size:2rem;" aria-hidden="true">☕</span>
        <p style="font-family:var(--font-serif);font-size:1.25rem;color:var(--cream);">Your cup bag is empty</p>
        <p style="font-size:0.88rem;">Explore our handcrafted brews or single-estate beans to begin your demo order.</p>
        <button type="button" class="btn btn--primary btn--sm" data-action="close-and-menu">Explore Menu</button>
      </div>
    `;
    footer.hidden = true;
    return;
  }

  let subtotal = 0;
  body.innerHTML = store.cart
    .map((entry) => {
      const product = productMap.get(entry.id);
      if (!product) return '';
      const unit = getItemUnitPrice(entry.id, entry.size);
      const lineTotal = unit * entry.qty;
      subtotal += lineTotal;
      return `
        <div class="drawer-item">
          <img src="${product.image}" alt="${product.alt}" />
          <div>
            <div class="drawer-item__top">
              <div>
                <div class="drawer-item__title">${product.name}</div>
                <div class="drawer-item__sub">${entry.size}</div>
              </div>
              <button type="button" class="drawer-item__remove" data-action="remove-cart" data-id="${entry.id}" data-size="${entry.size}" aria-label="Remove ${product.name}">×</button>
            </div>
            <div class="drawer-item__actions">
              <div class="qty-control" aria-label="Quantity for ${product.name}">
                <button type="button" data-action="qty-cart" data-delta="-1" data-id="${entry.id}" data-size="${entry.size}" aria-label="Decrease quantity">−</button>
                <span>${entry.qty}</span>
                <button type="button" data-action="qty-cart" data-delta="1" data-id="${entry.id}" data-size="${entry.size}" aria-label="Increase quantity">+</button>
              </div>
              <strong style="color:var(--caramel-light);font-family:var(--font-serif);font-size:1.08rem;">${formatINR(lineTotal)}</strong>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  const gst = Math.round(subtotal * 0.05);
  document.getElementById('cartSubtotal').textContent = formatINR(subtotal);
  document.getElementById('cartGst').textContent = formatINR(gst);
  document.getElementById('cartTotal').textContent = formatINR(subtotal + gst);
  footer.hidden = false;
}

function renderWishlistDrawer() {
  const body = document.getElementById('wishBody');
  if (!body) return;

  if (!store.wishlist.length) {
    body.innerHTML = `
      <div class="drawer__empty">
        <span style="font-size:2rem;" aria-hidden="true">♡</span>
        <p style="font-family:var(--font-serif);font-size:1.25rem;color:var(--cream);">No saved favorites yet</p>
        <p style="font-size:0.88rem;">Tap the heart icon on any coffee to save it here for this session.</p>
      </div>
    `;
    return;
  }

  body.innerHTML = store.wishlist
    .map((id) => {
      const product = productMap.get(id);
      if (!product) return '';
      return `
        <div class="drawer-item">
          <img src="${product.image}" alt="${product.alt}" />
          <div>
            <div class="drawer-item__top">
              <div>
                <div class="drawer-item__title">${product.name}</div>
                <div class="drawer-item__sub">${formatINR(product.price)} · ${product.roastLabel}</div>
              </div>
              <button type="button" class="drawer-item__remove" data-action="toggle-wish" data-id="${product.id}" aria-label="Remove ${product.name} from wishlist">×</button>
            </div>
            <div class="drawer-item__actions">
              <button type="button" class="btn btn--primary btn--sm" data-action="move-to-cart" data-id="${product.id}">Move to Bag</button>
              <button type="button" class="btn btn--secondary btn--sm" data-action="open-product" data-id="${product.id}">View</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

/* ---------- Overlay Management ---------- */
function openOverlay(el) {
  if (!el) return;
  lastFocusedElement = document.activeElement;
  el.classList.add('is-open');
  el.setAttribute('aria-hidden', 'false');
  document.body.classList.add('has-overlay');

  const focusable = el.querySelector('button, [href], input, select, textarea');
  if (focusable) {
    setTimeout(() => focusable.focus(), 80);
  }
}

function closeOverlay(el) {
  if (!el) return;
  el.classList.remove('is-open');
  el.setAttribute('aria-hidden', 'true');
  const stillOpen = document.querySelector('.modal-backdrop.is-open, .drawer.is-open, .mobile-nav.is-open');
  if (!stillOpen) {
    document.body.classList.remove('has-overlay');
  }
  if (el.id === 'cartDrawer' || el.id === 'wishDrawer') {
    document.getElementById('drawerBackdrop')?.classList.remove('is-open');
  }
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

function openDrawer(drawerId) {
  closeAllOverlays();
  const stack = document.getElementById('toastStack');
  if (stack) stack.innerHTML = '';
  document.getElementById('drawerBackdrop')?.classList.add('is-open');
  openOverlay(document.getElementById(drawerId));
}

function closeAllOverlays() {
  document.querySelectorAll('.modal-backdrop.is-open, .drawer.is-open, .mobile-nav.is-open').forEach((el) => {
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
  });
  document.getElementById('drawerBackdrop')?.classList.remove('is-open');
  document.body.classList.remove('has-overlay');
}

/* ---------- Toast Notifications ---------- */
function showToast(message) {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = message;
  stack.appendChild(el);
  animateToastIn(el);

  setTimeout(() => {
    animateToastOut(el, () => el.remove());
  }, 2600);
}

/* ---------- Lightbox ---------- */
function openLightbox(index) {
  const item = GALLERY_ITEMS[index];
  if (!item) return;
  const modal = document.getElementById('lightboxModal');
  document.getElementById('lightboxImg').src = item.src;
  document.getElementById('lightboxImg').alt = item.alt;
  document.getElementById('lightboxTag').textContent = item.tag;
  document.getElementById('lightboxTitle').textContent = item.title;
  openOverlay(modal);
}

/* ---------- Scroll Spy & Header State ---------- */
function initScrollSpy() {
  const header = document.getElementById('siteHeader');
  const navLinks = Array.from(document.querySelectorAll('.nav-desktop a[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 36);
    const marker = window.scrollY + 140;
    let current = sections[0]?.id;
    sections.forEach((sec) => {
      if (sec.offsetTop <= marker) current = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${current}`);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- Form Validation ---------- */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function setFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(`${inputId}Error`);
  if (!input || !errorEl) return;
  errorEl.textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function handleContactSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('contactName').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const topic = document.getElementById('contactTopic').value;
  const message = document.getElementById('contactMessage').value.trim();
  const status = document.getElementById('contactStatus');

  let valid = true;
  if (name.length < 2) {
    setFieldError('contactName', 'Please enter your full name (at least 2 characters).');
    valid = false;
  } else {
    setFieldError('contactName', '');
  }

  if (!isValidEmail(email)) {
    setFieldError('contactEmail', 'Please enter a valid email address.');
    valid = false;
  } else {
    setFieldError('contactEmail', '');
  }

  if (message.length < 12) {
    setFieldError('contactMessage', 'Please share at least 12 characters so we can assist you.');
    valid = false;
  } else {
    setFieldError('contactMessage', '');
  }

  if (!valid) {
    status.hidden = false;
    status.className = 'form-status form-status--error';
    status.textContent = 'Please check the highlighted fields before sending your demo message.';
    return;
  }

  status.hidden = false;
  status.className = 'form-status form-status--success';
  status.innerHTML = `<strong>Demo message validated (${topic}).</strong> Thank you! Because this website prioritizes your privacy, your message was <em>not</em> transmitted to any server or stored in browser storage.`;
  e.target.reset();
  showToast('Demo inquiry validated — no data stored.');
}

function handleNewsletterSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('newsletterEmail');
  const status = document.getElementById('newsletterStatus');
  const email = input.value.trim();

  if (!isValidEmail(email)) {
    status.hidden = false;
    status.className = 'form-status form-status--error';
    status.textContent = 'Please enter a valid email address to preview the newsletter signup.';
    input.setAttribute('aria-invalid', 'true');
    return;
  }

  input.setAttribute('aria-invalid', 'false');
  status.hidden = false;
  status.className = 'form-status form-status--success';
  status.textContent =
    'Demo subscription preview confirmed! No email address was transmitted, shared, or saved anywhere.';
  e.target.reset();
  showToast('Newsletter demo confirmed — zero data saved.');
}

/* ---------- Event Delegation ---------- */
function bindEvents() {
  // Smooth curtain navigation for in-page links
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor) {
      const href = anchor.getAttribute('href');
      if (href && href.length > 1 && document.querySelector(href)) {
        e.preventDefault();
        closeAllOverlays();
        smoothNavigateWithCurtain(href);
        return;
      }
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    const id = actionEl.dataset.id;

    switch (action) {
      case 'open-product':
        openProductModal(id);
        break;
      case 'quick-add': {
        const product = productMap.get(id);
        if (!product) break;
        const defaultSize = product.sizes.find((s) => s.delta === 0) || product.sizes[0];
        addToCart(id, defaultSize.label, 1);
        showToast(`Added ${product.name} to your demo bag`);
        break;
      }
      case 'toggle-wish': {
        const product = productMap.get(id);
        const nowSaved = toggleWishlist(id);
        actionEl.classList.remove('is-popping');
        void actionEl.offsetWidth;
        actionEl.classList.add('is-popping');
        if (product) {
          showToast(nowSaved ? `Saved ${product.name} to wishlist` : `Removed ${product.name} from wishlist`);
        }
        break;
      }
      case 'move-to-cart': {
        const product = productMap.get(id);
        if (!product) break;
        const defaultSize = product.sizes.find((s) => s.delta === 0) || product.sizes[0];
        addToCart(id, defaultSize.label, 1);
        toggleWishlist(id);
        showToast(`Moved ${product.name} to your bag`);
        break;
      }
      case 'qty-cart':
        updateCartQty(id, actionEl.dataset.size, Number(actionEl.dataset.delta));
        break;
      case 'remove-cart':
        removeFromCart(id, actionEl.dataset.size);
        break;
      case 'clear-cart':
        clearCart();
        showToast('Demo bag cleared');
        break;
      case 'checkout-demo':
        clearCart();
        closeAllOverlays();
        showToast('Demo order complete! No payment or personal data collected.');
        break;
      case 'open-cart':
        openDrawer('cartDrawer');
        break;
      case 'open-wish':
        openDrawer('wishDrawer');
        break;
      case 'open-privacy':
        closeAllOverlays();
        openOverlay(document.getElementById('privacyModal'));
        break;
      case 'open-lightbox':
        openLightbox(Number(actionEl.dataset.index));
        break;
      case 'close-overlay':
        closeAllOverlays();
        break;
      case 'close-and-menu':
        closeAllOverlays();
        smoothNavigateWithCurtain('#menu');
        break;
      case 'open-mobile-nav':
        openOverlay(document.getElementById('mobileNav'));
        break;
      case 'reset-filters': {
        setCategory('all');
        setSearch('');
        const searchInput = document.getElementById('menuSearch');
        if (searchInput) searchInput.value = '';
        document.getElementById('searchClear').hidden = true;
        document.querySelectorAll('.filter-pill').forEach((p) => {
          const isAll = p.dataset.category === 'all';
          p.classList.toggle('is-active', isAll);
          p.setAttribute('aria-pressed', String(isAll));
        });
        renderMenuGrid(true);
        break;
      }
      default:
        break;
    }
  });

  // Keyboard activation for clickable card image wrappers
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-action="open-product"][role="button"]')) {
      e.preventDefault();
      openProductModal(e.target.dataset.id);
    }
  });

  // Click backdrop to close modals & drawers
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeOverlay(backdrop);
    });
  });

  document.getElementById('drawerBackdrop')?.addEventListener('click', closeAllOverlays);

  // Category filter pills
  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.dataset.category;
      setCategory(cat);
      document.querySelectorAll('.filter-pill').forEach((p) => {
        const active = p === pill;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-pressed', String(active));
      });
      renderMenuGrid(true);
    });
  });

  // Search input
  const searchInput = document.getElementById('menuSearch');
  const clearBtn = document.getElementById('searchClear');
  if (searchInput && clearBtn) {
    searchInput.addEventListener('input', () => {
      setSearch(searchInput.value);
      clearBtn.hidden = searchInput.value.length === 0;
      renderMenuGrid(true);
    });
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearBtn.hidden = true;
      setSearch('');
      renderMenuGrid(true);
      searchInput.focus();
    });
  }

  // Modal size selection & actions
  document.getElementById('modalSizes')?.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-size-index]');
    if (!pill || !activeModalProductId) return;
    activeModalSizeIndex = Number(pill.dataset.sizeIndex);
    renderModalSizes(productMap.get(activeModalProductId));
  });

  document.getElementById('modalAddBtn')?.addEventListener('click', () => {
    if (!activeModalProductId) return;
    const product = productMap.get(activeModalProductId);
    const chosenSize = product.sizes[activeModalSizeIndex];
    addToCart(product.id, chosenSize.label, 1);
    closeOverlay(document.getElementById('productModal'));
    showToast(`Added ${product.name} (${chosenSize.label}) to bag`);
  });

  document.getElementById('modalWishBtn')?.addEventListener('click', () => {
    if (!activeModalProductId) return;
    const product = productMap.get(activeModalProductId);
    const saved = toggleWishlist(activeModalProductId);
    showToast(saved ? `Saved ${product.name} to wishlist` : `Removed ${product.name} from wishlist`);
  });

  // Forms
  document.getElementById('contactForm')?.addEventListener('submit', handleContactSubmit);
  document.getElementById('newsletterForm')?.addEventListener('submit', handleNewsletterSubmit);

  // Scroll to top
  document.getElementById('scrollTopBtn')?.addEventListener('click', () => {
    smoothNavigateWithCurtain('#home');
  });
}

document.addEventListener('DOMContentLoaded', init);
