(function () {
  'use strict';

  const Store = window.TerraKopiStore;
  const UI = window.TerraKopiUI;
  const S = window.TerraKopiSanitize;

  if (!Store || !UI || !S) {
    return;
  }

  let activeCategory = 'All';
  let currentProducts = [];
  let cart = Store.getCart();
  let toastTimer = null;

  const catalogEl = document.getElementById('catalog-container');
  const postsEl = document.getElementById('posts-container');
  const cartCountEl = document.getElementById('cart-count');
  const cartItemsEl = document.getElementById('cart-items-list');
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
    document.getElementById('detail-modal-close')
  );
  const cartDialog = UI.createDialogController(
    document.getElementById('cart-drawer-backdrop'),
    document.getElementById('cart-drawer-close')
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
    }, 3200);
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

  function openProductModal(product, triggerEl) {
    const tagEl = document.getElementById('detail-modal-tag');
    const titleEl = document.getElementById('detail-modal-title');
    const bodyEl = document.getElementById('detail-modal-body');

    tagEl.textContent = product.category;
    titleEl.textContent = product.name;
    bodyEl.replaceChildren();

    const img = document.createElement('img');
    img.className = 'modal-image';
    img.src = S.sanitizeImagePath(product.image);
    img.alt = product.name + ' closeup';
    img.width = 720;
    img.height = 540;
    bodyEl.appendChild(img);

    bodyEl.appendChild(UI.el('p', 'product-origin', product.origin + ' | ' + product.weight));
    bodyEl.appendChild(UI.el('p', 'product-price', S.formatUsd(product.price)));
    bodyEl.appendChild(UI.el('p', '', product.description));

    const addBtn = UI.el('button', 'btn btn-primary', 'Add to Brew Bag');
    addBtn.type = 'button';
    addBtn.addEventListener('click', function () {
      addToCart(product);
      detailDialog.close();
    });
    bodyEl.appendChild(addBtn);

    detailDialog.open(triggerEl);
  }

  function openPostModal(post, triggerEl) {
    const tagEl = document.getElementById('detail-modal-tag');
    const titleEl = document.getElementById('detail-modal-title');
    const bodyEl = document.getElementById('detail-modal-body');

    tagEl.textContent = post.category + ' | ' + post.date;
    titleEl.textContent = post.title;
    bodyEl.replaceChildren();
    bodyEl.appendChild(UI.el('p', '', post.excerpt));
    bodyEl.appendChild(
      UI.el(
        'p',
        'form-hint',
        'Published via TerraKopi client-side demo microblog. Edit or remove entries in admin.html.'
      )
    );

    detailDialog.open(triggerEl);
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
    showToast('Added ' + product.name + ' to your Brew Bag.');
  }

  function updateCartQty(productId, delta) {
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

  function renderCartDrawer() {
    if (!cartItemsEl || !cartSubtotalEl) {
      return;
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
        UI.createEmptyState(
          'Your Brew Bag is empty',
          'Choose a single-origin bag or manual brew tool from the catalog to test the bag flow.'
        )
      );
      cartSubtotalEl.textContent = '$0.00';
      if (checkoutBtn) {
        checkoutBtn.disabled = true;
      }
      return;
    }

    let subtotal = 0;
    validRows.forEach(function (row) {
      const product = productMap.get(row.productId);
      const lineTotal = product.price * row.qty;
      subtotal += lineTotal;

      const rowEl = UI.el('div', 'cart-row');
      const top = UI.el('div', 'cart-row-top');
      top.appendChild(UI.el('strong', '', product.name));
      top.appendChild(UI.el('span', '', S.formatUsd(lineTotal)));

      const controls = UI.el('div', 'cart-row-controls');
      const qtyGroup = UI.el('div', 'qty-group');

      const decBtn = UI.el('button', 'btn btn-secondary btn-sm', '-');
      decBtn.type = 'button';
      decBtn.setAttribute('aria-label', 'Decrease quantity of ' + product.name);
      decBtn.addEventListener('click', function () {
        updateCartQty(product.id, -1);
      });

      const qtyText = UI.el('span', '', 'Qty: ' + row.qty);

      const incBtn = UI.el('button', 'btn btn-secondary btn-sm', '+');
      incBtn.type = 'button';
      incBtn.setAttribute('aria-label', 'Increase quantity of ' + product.name);
      incBtn.addEventListener('click', function () {
        updateCartQty(product.id, 1);
      });

      qtyGroup.appendChild(decBtn);
      qtyGroup.appendChild(qtyText);
      qtyGroup.appendChild(incBtn);

      const removeBtn = UI.el('button', 'btn btn-danger btn-sm', 'Remove');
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

    cartSubtotalEl.textContent = S.formatUsd(subtotal);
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
          'Catalog storage needs recovery',
          result.error,
          'Restore Default Catalog',
          function () {
            Store.resetDemoData();
            renderAllData(false);
            showToast('Default TerraKopi demo catalog restored.');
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
      catalogEl.appendChild(
        UI.createEmptyState(
          isFiltered ? 'No items in "' + activeCategory + '"' : 'No products in the catalog yet',
          isFiltered
            ? 'Clear the active category filter to view all roasts and brew gear.'
            : 'All demo products were deleted in the Admin Dashboard. Restore demo items or add a new product in admin.html.',
          isFiltered ? 'Show All Products' : 'Restore Demo Catalog',
          function () {
            if (isFiltered) {
              setCategoryFilter('All');
            } else {
              Store.resetDemoData();
              renderAllData(false);
              showToast('Demo products restored.');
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
      postsEl.appendChild(
        UI.createErrorState(
          'Microblog storage could not be read',
          result.error,
          'Restore Demo Updates',
          function () {
            Store.resetDemoData();
            renderAllData(false);
            showToast('Demo microblog updates restored.');
          }
        )
      );
      return;
    }

    if (result.items.length === 0) {
      postsEl.appendChild(
        UI.createEmptyState(
          'No updates published yet',
          'Publish a roast log or brew guide from the Admin Dashboard, or restore the starter notes.',
          'Restore Starter Updates',
          function () {
            Store.resetDemoData();
            renderAllData(false);
            showToast('Starter updates restored.');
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
      catalogEl.replaceChildren(UI.createLoadingState('Loading fresh roast lots and brew gear...'));
      postsEl.replaceChildren(UI.createLoadingState('Loading latest roastery updates...'));
      window.setTimeout(function () {
        renderProducts();
        renderPosts();
      }, 180);
      return;
    }
    renderProducts();
    renderPosts();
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
      renderCartDrawer();
      cartDialog.open(openCartBtn);
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function () {
      if (cart.length === 0) {
        return;
      }
      cart = [];
      Store.saveCart(cart);
      syncCartBadge();
      renderCartDrawer();
      cartDialog.close();
      showToast('Demo order recorded locally. No real charge was made.');
    });
  }

  // Reflect Admin Dashboard edits immediately across browser tabs.
  window.addEventListener('storage', function (event) {
    if (event.key === Store.KEYS.products || event.key === Store.KEYS.posts || event.key === null) {
      renderAllData(false);
    }
  });

  setupMobileMenu();
  syncCartBadge();
  renderAllData(true);
})();
