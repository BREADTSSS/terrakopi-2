(function () {
  'use strict';

  const Store = window.TerraKopiStore;
  const UI = window.TerraKopiUI;
  const S = window.TerraKopiSanitize;

  if (!Store || !UI || !S) {
    return;
  }

  function t(key, params) {
    if (window.TerraKopiI18n && typeof window.TerraKopiI18n.t === 'function') {
      return window.TerraKopiI18n.t(key, params);
    }
    return key;
  }

  function translateCategory(rawCategory) {
    if (window.TerraKopiI18n && typeof window.TerraKopiI18n.translateCategory === 'function') {
      return window.TerraKopiI18n.translateCategory(rawCategory);
    }
    return rawCategory;
  }

  function localizeProduct(product) {
    if (window.TerraKopiI18n && typeof window.TerraKopiI18n.localizeProduct === 'function') {
      return window.TerraKopiI18n.localizeProduct(product);
    }
    return Object.assign({}, product, { categoryLabel: product.category });
  }

  function localizePost(post) {
    if (window.TerraKopiI18n && typeof window.TerraKopiI18n.localizePost === 'function') {
      return window.TerraKopiI18n.localizePost(post);
    }
    return Object.assign({}, post, { categoryLabel: post.category });
  }

  let activeCategory = 'All';
  let currentProducts = [];
  let currentPosts = [];
  let activeModal = null;
  let lastConfirmedOrder = null;
  let cart = Store.getCart();
  let toastTimer = null;

  const catalogEl = document.getElementById('catalog-container');
  const postsEl = document.getElementById('posts-container');
  const cartCountEl = document.getElementById('cart-count');
  const cartItemsEl = document.getElementById('cart-items-list');
  const cartSummaryEl = document.getElementById('cart-summary-section');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const openCartBtn = document.getElementById('open-cart-btn');
  const checkoutBtn = document.getElementById('cart-checkout-btn');
  const heroGearBtn = document.getElementById('hero-gear-btn');
  const filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  const toastEl = document.getElementById('status-toast');

  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');

  const detailDialog = UI.createDialogController(
    document.getElementById('detail-modal-backdrop'),
    document.getElementById('detail-modal-close'),
    function () {
      activeModal = null;
    }
  );
  const cartDialog = UI.createDialogController(
    document.getElementById('cart-drawer-backdrop'),
    document.getElementById('cart-drawer-close'),
    function () {
      lastConfirmedOrder = null;
    }
  );

  function showToast(message) {
    if (!toastEl) {
      return;
    }
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, 3400);
  }

  function closeMobileMenu() {
    if (!mobileDrawer || !mobileMenuBtn) {
      return;
    }
    mobileDrawer.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function setupMobileMenu() {
    if (!mobileMenuBtn || !mobileDrawer) {
      return;
    }
    mobileMenuBtn.addEventListener('click', function () {
      const opening = mobileDrawer.hidden;
      mobileDrawer.hidden = !opening;
      mobileMenuBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
    });

    const links = mobileDrawer.querySelectorAll('.mobile-nav-link');
    links.forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mobileDrawer.hidden) {
        closeMobileMenu();
        mobileMenuBtn.focus();
      }
    });
  }

  function populateProductModal(product) {
    const tagEl = document.getElementById('detail-modal-tag');
    const titleEl = document.getElementById('detail-modal-title');
    const bodyEl = document.getElementById('detail-modal-body');
    const view = localizeProduct(product);

    tagEl.textContent = view.categoryLabel;
    titleEl.textContent = view.name;
    bodyEl.replaceChildren();

    const img = document.createElement('img');
    img.className = 'modal-image';
    img.src = S.sanitizeImagePath(product.image);
    img.alt = view.name;
    img.width = 720;
    img.height = 540;
    bodyEl.appendChild(img);

    bodyEl.appendChild(UI.el('p', 'product-origin', view.origin + ' | ' + view.weight));
    bodyEl.appendChild(UI.el('p', 'product-price', S.formatIDR(product.price)));
    bodyEl.appendChild(UI.el('p', '', view.description));

    const addBtn = UI.el('button', 'btn btn-primary', t('catalog.addToBrewBag'));
    addBtn.type = 'button';
    addBtn.addEventListener('click', function () {
      addToCart(product);
      detailDialog.close();
    });
    bodyEl.appendChild(addBtn);
  }

  function populatePostModal(post) {
    const tagEl = document.getElementById('detail-modal-tag');
    const titleEl = document.getElementById('detail-modal-title');
    const bodyEl = document.getElementById('detail-modal-body');
    const view = localizePost(post);

    tagEl.textContent = view.categoryLabel + ' | ' + post.date;
    titleEl.textContent = view.title;
    bodyEl.replaceChildren();
    bodyEl.appendChild(UI.el('p', '', view.excerpt));
    bodyEl.appendChild(UI.el('p', 'form-hint', t('updates.modalFooterNote')));
  }

  function openProductModal(product, triggerEl) {
    activeModal = { type: 'product', id: product.id };
    populateProductModal(product);
    detailDialog.open(triggerEl);
  }

  function openPostModal(post, triggerEl) {
    activeModal = { type: 'post', id: post.id };
    populatePostModal(post);
    detailDialog.open(triggerEl);
  }

  function refreshOpenModal() {
    if (!activeModal || !detailDialog.isOpen()) {
      return;
    }
    if (activeModal.type === 'product') {
      const product = currentProducts.find(function (p) {
        return p.id === activeModal.id;
      });
      if (product) {
        populateProductModal(product);
      } else {
        detailDialog.close();
      }
      return;
    }
    if (activeModal.type === 'post') {
      const post = currentPosts.find(function (p) {
        return p.id === activeModal.id;
      });
      if (post) {
        populatePostModal(post);
      } else {
        detailDialog.close();
      }
    }
  }

  function syncCartBadge() {
    const totalQty = cart.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
    if (cartCountEl) {
      cartCountEl.textContent = String(totalQty);
    }
  }

  function addToCart(product) {
    lastConfirmedOrder = null;
    const existing = cart.find(function (row) {
      return row.productId === product.id;
    });
    if (existing) {
      existing.qty = Math.min(99, existing.qty + 1);
    } else {
      cart.push({ productId: product.id, qty: 1 });
    }
    Store.saveCart(cart);
    syncCartBadge();
    renderCartDrawer();
    const view = localizeProduct(product);
    showToast(t('cart.toastAdded', { name: view.name }));
  }

  function updateCartQty(productId, delta) {
    lastConfirmedOrder = null;
    cart = cart
      .map(function (row) {
        if (row.productId !== productId) {
          return row;
        }
        return { productId: row.productId, qty: row.qty + delta };
      })
      .filter(function (row) {
        return row.qty > 0;
      });
    Store.saveCart(cart);
    syncCartBadge();
    renderCartDrawer();
  }

  function resolveOrderItemName(item) {
    const matchingProduct = currentProducts.find(function (p) {
      return p.id === item.productId;
    });
    if (matchingProduct) {
      return localizeProduct(matchingProduct).name;
    }
    return item.name;
  }

  function renderOrderConfirmation(order) {
    if (!cartItemsEl) {
      return;
    }
    cartItemsEl.replaceChildren();
    if (cartSummaryEl) {
      cartSummaryEl.hidden = true;
    }

    const card = UI.el('section', 'order-confirm-card');
    card.setAttribute('aria-live', 'polite');

    card.appendChild(UI.el('span', 'tag tag--olive', t('cart.orderConfirmedBadge')));
    card.appendChild(UI.el('h3', 'order-confirm-title', t('cart.orderThankYouTitle')));
    card.appendChild(UI.el('p', 'order-confirm-body', t('cart.orderThankYouBody')));

    const meta = UI.el('div', 'order-confirm-meta');
    const idRow = UI.el('div', 'order-meta-row');
    idRow.appendChild(UI.el('span', '', t('cart.orderIdLabel')));
    idRow.appendChild(UI.el('strong', '', order.id));
    meta.appendChild(idRow);

    const statusRow = UI.el('div', 'order-meta-row');
    statusRow.appendChild(UI.el('span', '', t('cart.orderStatusLabel')));
    statusRow.appendChild(UI.el('span', 'status-badge status-badge--pending', t('cart.orderStatusPending')));
    meta.appendChild(statusRow);
    card.appendChild(meta);

    card.appendChild(UI.el('h4', 'order-summary-heading', t('cart.orderSummaryHeading')));
    const list = UI.el('ul', 'order-summary-list');
    order.items.forEach(function (item) {
      const li = UI.el('li', 'order-summary-row');
      li.appendChild(UI.el('span', '', resolveOrderItemName(item) + ' x' + item.qty));
      li.appendChild(UI.el('strong', '', S.formatIDR(item.price * item.qty)));
      list.appendChild(li);
    });
    card.appendChild(list);

    const totalRow = UI.el('div', 'order-confirm-total');
    totalRow.appendChild(UI.el('span', '', t('cart.orderTotalLabel')));
    totalRow.appendChild(UI.el('strong', '', S.formatIDR(order.total)));
    card.appendChild(totalRow);

    const continueBtn = UI.el('button', 'btn btn-primary w-full', t('cart.continueShopping'));
    continueBtn.type = 'button';
    continueBtn.addEventListener('click', function () {
      lastConfirmedOrder = null;
      cartDialog.close();
      renderCartDrawer();
    });
    card.appendChild(continueBtn);

    cartItemsEl.appendChild(card);
  }

  function renderCartDrawer() {
    if (!cartItemsEl || !cartSubtotalEl) {
      return;
    }

    if (lastConfirmedOrder) {
      renderOrderConfirmation(lastConfirmedOrder);
      return;
    }

    if (cartSummaryEl) {
      cartSummaryEl.hidden = false;
    }
    cartItemsEl.replaceChildren();

    const productMap = new Map();
    currentProducts.forEach(function (p) {
      productMap.set(p.id, p);
    });

    const validRows = cart.filter(function (row) {
      return productMap.has(row.productId);
    });

    if (validRows.length === 0) {
      cartItemsEl.appendChild(
        UI.createEmptyState(t('cart.emptyTitle'), t('cart.emptyDetail'))
      );
      cartSubtotalEl.textContent = S.formatIDR(0);
      if (checkoutBtn) {
        checkoutBtn.disabled = true;
      }
      return;
    }

    let subtotal = 0;
    validRows.forEach(function (row) {
      const product = productMap.get(row.productId);
      const view = localizeProduct(product);
      const lineTotal = product.price * row.qty;
      subtotal += lineTotal;

      const rowEl = UI.el('div', 'cart-row');
      const top = UI.el('div', 'cart-row-top');
      top.appendChild(UI.el('strong', '', view.name));
      top.appendChild(UI.el('span', '', S.formatIDR(lineTotal)));

      const controls = UI.el('div', 'cart-row-controls');
      const qtyGroup = UI.el('div', 'qty-group');

      const decBtn = UI.el('button', 'btn btn-secondary btn-sm', '-');
      decBtn.type = 'button';
      decBtn.setAttribute('aria-label', t('a11y.decreaseQty', { name: view.name }));
      decBtn.addEventListener('click', function () {
        updateCartQty(product.id, -1);
      });

      const qtyText = UI.el('span', '', t('cart.qtyPrefix') + row.qty);

      const incBtn = UI.el('button', 'btn btn-secondary btn-sm', '+');
      incBtn.type = 'button';
      incBtn.setAttribute('aria-label', t('a11y.increaseQty', { name: view.name }));
      incBtn.addEventListener('click', function () {
        updateCartQty(product.id, 1);
      });

      qtyGroup.appendChild(decBtn);
      qtyGroup.appendChild(qtyText);
      qtyGroup.appendChild(incBtn);

      const removeBtn = UI.el('button', 'btn btn-danger btn-sm', t('cart.remove'));
      removeBtn.type = 'button';
      removeBtn.addEventListener('click', function () {
        updateCartQty(product.id, -row.qty);
      });

      controls.appendChild(qtyGroup);
      controls.appendChild(removeBtn);

      rowEl.appendChild(top);
      rowEl.appendChild(controls);
      cartItemsEl.appendChild(rowEl);
    });

    cartSubtotalEl.textContent = S.formatIDR(subtotal);
    if (checkoutBtn) {
      checkoutBtn.disabled = false;
    }
  }

  function renderProducts() {
    if (!catalogEl) {
      return;
    }
    const result = Store.getProducts();
    catalogEl.replaceChildren();

    if (!result.ok) {
      currentProducts = [];
      catalogEl.appendChild(
        UI.createErrorState(
          t('catalog.errorTitle'),
          result.error,
          t('catalog.errorAction'),
          function () {
            Store.resetDemoData();
            renderAllData(false);
            showToast(t('catalog.toastRestored'));
          }
        )
      );
      renderCartDrawer();
      return;
    }

    currentProducts = result.items;
    const visible = activeCategory === 'All'
      ? currentProducts
      : currentProducts.filter(function (item) {
          return item.category === activeCategory;
        });

    if (visible.length === 0) {
      const isFiltered = activeCategory !== 'All' && currentProducts.length > 0;
      const categoryLabel = translateCategory(activeCategory);
      catalogEl.appendChild(
        UI.createEmptyState(
          isFiltered ? t('catalog.emptyFilteredTitle', { category: categoryLabel }) : t('catalog.emptyAllTitle'),
          isFiltered ? t('catalog.emptyFilteredDetail') : t('catalog.emptyAllDetail'),
          isFiltered ? t('catalog.emptyFilteredAction') : t('catalog.emptyAllAction'),
          function () {
            if (isFiltered) {
              setCategoryFilter('All');
            } else {
              Store.resetDemoData();
              renderAllData(false);
              showToast(t('catalog.toastDemoRestored'));
            }
          }
        )
      );
      renderCartDrawer();
      return;
    }

    visible.forEach(function (product) {
      catalogEl.appendChild(
        UI.createProductCard(product, {
          onAddToBag: addToCart,
          onViewDetails: openProductModal
        })
      );
    });

    syncCartBadge();
    renderCartDrawer();
  }

  function renderPosts() {
    if (!postsEl) {
      return;
    }
    const result = Store.getPosts();
    postsEl.replaceChildren();

    if (!result.ok) {
      currentPosts = [];
      postsEl.appendChild(
        UI.createErrorState(
          t('updates.errorTitle'),
          result.error,
          t('updates.errorAction'),
          function () {
            Store.resetDemoData();
            renderAllData(false);
            showToast(t('updates.toastRestored'));
          }
        )
      );
      return;
    }

    currentPosts = result.items;

    if (result.items.length === 0) {
      postsEl.appendChild(
        UI.createEmptyState(
          t('updates.emptyTitle'),
          t('updates.emptyDetail'),
          t('updates.emptyAction'),
          function () {
            Store.resetDemoData();
            renderAllData(false);
            showToast(t('updates.toastStarterRestored'));
          }
        )
      );
      return;
    }

    result.items.forEach(function (post) {
      postsEl.appendChild(UI.createPostCard(post, openPostModal));
    });
  }

  function setCategoryFilter(category) {
    activeCategory = category;
    filterButtons.forEach(function (btn) {
      const match = btn.getAttribute('data-filter') === category;
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });
    renderProducts();
  }

  function renderAllData(withBriefLoading) {
    if (withBriefLoading && catalogEl && postsEl) {
      catalogEl.replaceChildren(UI.createLoadingState(t('catalog.loading')));
      postsEl.replaceChildren(UI.createLoadingState(t('updates.loading')));
      window.setTimeout(function () {
        renderProducts();
        renderPosts();
        refreshOpenModal();
      }, 180);
      return;
    }
    renderProducts();
    renderPosts();
    refreshOpenModal();
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const cat = btn.getAttribute('data-filter') || 'All';
      setCategoryFilter(cat);
    });
  });

  if (heroGearBtn) {
    heroGearBtn.addEventListener('click', function () {
      setCategoryFilter('Brew Gear');
      const section = document.getElementById('products');
      if (section) {
        section.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    });
  }

  if (openCartBtn) {
    openCartBtn.addEventListener('click', function () {
      lastConfirmedOrder = null;
      renderCartDrawer();
      cartDialog.open(openCartBtn);
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function () {
      const productMap = new Map();
      currentProducts.forEach(function (p) {
        productMap.set(p.id, p);
      });

      const orderItems = cart
        .filter(function (row) {
          return productMap.has(row.productId);
        })
        .map(function (row) {
          const product = productMap.get(row.productId);
          return {
            productId: product.id,
            name: product.name,
            qty: row.qty,
            price: product.price
          };
        });

      if (orderItems.length === 0) {
        return;
      }

      const created = Store.createOrder(orderItems);
      if (!created.ok) {
        showToast(t('cart.orderSaveError'));
        return;
      }

      cart = [];
      Store.saveCart(cart);
      syncCartBadge();
      lastConfirmedOrder = created.order;
      renderCartDrawer();
      showToast(t('cart.toastOrdered', { id: created.order.id }));
    });
  }

  // Reflect Admin Dashboard edits immediately across browser tabs.
  window.addEventListener('storage', function (event) {
    if (event.key === Store.KEYS.products || event.key === Store.KEYS.posts || event.key === null) {
      renderAllData(false);
    }
  });

  // Re-render product cards, microblog grid, cart drawer, and open modals on language switch.
  window.addEventListener('terrakopi:langchange', function () {
    renderAllData(false);
  });

  setupMobileMenu();
  syncCartBadge();
  renderAllData(true);
})();
