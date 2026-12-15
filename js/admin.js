(function () {
  'use strict';

  const Store = window.TerraKopiStore;
  const UI = window.TerraKopiUI;
  const S = window.TerraKopiSanitize;

  if (!Store || !UI || !S) {
    return;
  }

  // Public demonstration identifiers only; never use client checks in production.
  const DEMO_EMAIL = 'demo@terrakopi.local';
  const DEMO_PASSPHRASE = 'terrakopi-demo';

  let toastTimer = null;

  const loginView = document.getElementById('login-view');
  const workspaceView = document.getElementById('workspace-view');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const loginForm = document.getElementById('login-form');
  const loginEmail = document.getElementById('login-email');
  const loginPassphrase = document.getElementById('login-passphrase');
  const loginFeedback = document.getElementById('login-feedback');
  const fillDemoBtn = document.getElementById('fill-demo-btn');
  const toastEl = document.getElementById('admin-toast');

  const tabProducts = document.getElementById('tab-products');
  const tabPosts = document.getElementById('tab-posts');
  const tabOrders = document.getElementById('tab-orders');
  const panelProducts = document.getElementById('panel-products');
  const panelPosts = document.getElementById('panel-posts');
  const panelOrders = document.getElementById('panel-orders');
  const productsTabCount = document.getElementById('products-tab-count');
  const postsTabCount = document.getElementById('posts-tab-count');
  const ordersTabCount = document.getElementById('orders-tab-count');

  const productForm = document.getElementById('product-form');
  const productFormHeading = document.getElementById('product-form-heading');
  const productIdInput = document.getElementById('product-id');
  const productNameInput = document.getElementById('product-name');
  const productCategoryInput = document.getElementById('product-category');
  const productPriceInput = document.getElementById('product-price');
  const productOriginInput = document.getElementById('product-origin');
  const productWeightInput = document.getElementById('product-weight');
  const productImageInput = document.getElementById('product-image');
  const productDescInput = document.getElementById('product-description');
  const productFeaturedInput = document.getElementById('product-featured');
  const productSubmitBtn = document.getElementById('product-submit-btn');
  const productCancelBtn = document.getElementById('product-cancel-btn');
  const productFeedback = document.getElementById('product-feedback');
  const productListEl = document.getElementById('admin-product-list');

  const postForm = document.getElementById('post-form');
  const postFormHeading = document.getElementById('post-form-heading');
  const postIdInput = document.getElementById('post-id');
  const postTitleInput = document.getElementById('post-title');
  const postCategoryInput = document.getElementById('post-category');
  const postDateInput = document.getElementById('post-date');
  const postExcerptInput = document.getElementById('post-excerpt');
  const postSubmitBtn = document.getElementById('post-submit-btn');
  const postCancelBtn = document.getElementById('post-cancel-btn');
  const postFeedback = document.getElementById('post-feedback');
  const postListEl = document.getElementById('admin-post-list');
  const ordersContainerEl = document.getElementById('admin-orders-container');

  const previewLoadingBtn = document.getElementById('preview-loading-btn');
  const simulateCorruptBtn = document.getElementById('simulate-corrupt-btn');
  const resetDemoBtn = document.getElementById('reset-demo-btn');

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

  function isSignedIn() {
    try {
      return window.sessionStorage.getItem(Store.KEYS.demoAuth) === 'active';
    } catch (err) {
      return false;
    }
  }

  function setSignedIn(active) {
    try {
      if (active) {
        window.sessionStorage.setItem(Store.KEYS.demoAuth, 'active');
      } else {
        window.sessionStorage.removeItem(Store.KEYS.demoAuth);
      }
    } catch (err) {
      // Continue with in-memory view switch if sessionStorage is restricted.
    }
    syncAuthView(active);
  }

  function syncAuthView(active) {
    loginView.hidden = active;
    workspaceView.hidden = !active;
    logoutBtn.hidden = !active;
    if (active) {
      renderWorkspace(false);
    }
  }

  function showFeedback(el, message, isError) {
    el.textContent = message;
    el.className = 'form-feedback ' + (isError ? 'form-feedback--error' : 'form-feedback--success');
    el.hidden = false;
  }

  function clearFeedback(el) {
    el.textContent = '';
    el.hidden = true;
  }

  function activateTab(tabName) {
    const map = [
      { key: 'products', tab: tabProducts, panel: panelProducts },
      { key: 'posts', tab: tabPosts, panel: panelPosts },
      { key: 'orders', tab: tabOrders, panel: panelOrders }
    ];
    map.forEach(function (entry) {
      const selected = entry.key === tabName;
      if (entry.tab) {
        entry.tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      }
      if (entry.panel) {
        entry.panel.hidden = !selected;
      }
    });
  }

  function formatOrderTimestamp(isoString) {
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) {
      return isoString;
    }
    return parsed.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function resetProductForm() {
    productForm.reset();
    productIdInput.value = '';
    productWeightInput.value = '250g Whole Bean';
    productFormHeading.textContent = 'Add Product';
    productSubmitBtn.textContent = 'Save Product';
    productCancelBtn.hidden = true;
  }

  function loadProductIntoForm(product) {
    productIdInput.value = product.id;
    productNameInput.value = product.name;
    productCategoryInput.value = product.category;
    productPriceInput.value = String(Math.round(product.price));
    productOriginInput.value = product.origin;
    productWeightInput.value = product.weight;
    productImageInput.value = S.sanitizeImagePath(product.image);
    productDescInput.value = product.description;
    productFeaturedInput.checked = Boolean(product.featured);
    productFormHeading.textContent = 'Edit Product';
    productSubmitBtn.textContent = 'Update Product';
    productCancelBtn.hidden = false;
    clearFeedback(productFeedback);
    productNameInput.focus();
  }

  function resetPostForm() {
    postForm.reset();
    postIdInput.value = '';
    postDateInput.value = new Date().toISOString().slice(0, 10);
    postFormHeading.textContent = 'Publish Microblog Update';
    postSubmitBtn.textContent = 'Publish Update';
    postCancelBtn.hidden = true;
  }

  function loadPostIntoForm(post) {
    postIdInput.value = post.id;
    postTitleInput.value = post.title;
    postCategoryInput.value = post.category;
    postDateInput.value = post.date;
    postExcerptInput.value = post.excerpt;
    postFormHeading.textContent = 'Edit Microblog Update';
    postSubmitBtn.textContent = 'Update Post';
    postCancelBtn.hidden = false;
    clearFeedback(postFeedback);
    postTitleInput.focus();
  }

  function renderProductList() {
    const result = Store.getProducts();
    productListEl.replaceChildren();

    if (!result.ok) {
      productsTabCount.textContent = '0';
      productListEl.appendChild(
        UI.createErrorState(
          'Product storage is corrupted',
          result.error,
          'Restore Valid Demo Data',
          function () {
            Store.resetDemoData();
            renderWorkspace(false);
            showFeedback(productFeedback, 'Recovered demo catalog from corrupted storage.', false);
          }
        )
      );
      return;
    }

    productsTabCount.textContent = String(result.items.length);

    if (result.items.length === 0) {
      productListEl.appendChild(
        UI.createEmptyState(
          'No products stored yet',
          'Add a single-origin coffee or brew tool using the form, or restore the starter TerraKopi catalog.',
          'Restore Starter Catalog',
          function () {
            Store.resetDemoData();
            renderWorkspace(false);
            showFeedback(productFeedback, 'Starter catalog restored.', false);
          }
        )
      );
      return;
    }

    result.items.forEach(function (product) {
      const card = UI.el('article', 'crud-item');

      const header = UI.el('div', 'crud-item-header');
      header.appendChild(UI.el('span', 'crud-item-title', product.name));
      header.appendChild(UI.el('strong', '', S.formatIDR(product.price)));

      const metaText = product.category + ' | ' + product.origin + ' | ' + product.weight + (product.featured ? ' | Flagship' : '');
      card.appendChild(header);
      card.appendChild(UI.el('p', 'crud-item-meta', metaText));
      card.appendChild(UI.el('p', 'product-desc', product.description));

      const actions = UI.el('div', 'crud-item-actions');
      const editBtn = UI.el('button', 'btn btn-secondary btn-sm', 'Edit');
      editBtn.type = 'button';
      editBtn.addEventListener('click', function () {
        loadProductIntoForm(product);
      });

      const deleteBtn = UI.el('button', 'btn btn-danger btn-sm', 'Delete');
      deleteBtn.type = 'button';
      deleteBtn.addEventListener('click', function () {
        const deleted = Store.deleteProduct(product.id);
        if (deleted.ok) {
          if (productIdInput.value === product.id) {
            resetProductForm();
          }
          renderProductList();
          showFeedback(productFeedback, 'Removed "' + product.name + '" from localStorage.', false);
        } else {
          showFeedback(productFeedback, deleted.error || 'Could not delete product.', true);
        }
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      card.appendChild(actions);
      productListEl.appendChild(card);
    });
  }

  function renderPostList() {
    const result = Store.getPosts();
    postListEl.replaceChildren();

    if (!result.ok) {
      postsTabCount.textContent = '0';
      postListEl.appendChild(
        UI.createErrorState(
          'Microblog storage is corrupted',
          result.error,
          'Restore Starter Updates',
          function () {
            Store.resetDemoData();
            renderWorkspace(false);
            showFeedback(postFeedback, 'Recovered starter microblog entries.', false);
          }
        )
      );
      return;
    }

    postsTabCount.textContent = String(result.items.length);

    if (result.items.length === 0) {
      postListEl.appendChild(
        UI.createEmptyState(
          'No microblog updates yet',
          'Write a roast log or brew note in the form, or restore the starter entries.',
          'Restore Starter Updates',
          function () {
            Store.resetDemoData();
            renderWorkspace(false);
            showFeedback(postFeedback, 'Starter updates restored.', false);
          }
        )
      );
      return;
    }

    result.items.forEach(function (post) {
      const card = UI.el('article', 'crud-item');

      const header = UI.el('div', 'crud-item-header');
      header.appendChild(UI.el('span', 'crud-item-title', post.title));
      header.appendChild(UI.el('span', 'tag', post.category));

      card.appendChild(header);
      card.appendChild(UI.el('p', 'crud-item-meta', 'Published: ' + post.date));
      card.appendChild(UI.el('p', 'product-desc', post.excerpt));

      const actions = UI.el('div', 'crud-item-actions');
      const editBtn = UI.el('button', 'btn btn-secondary btn-sm', 'Edit');
      editBtn.type = 'button';
      editBtn.addEventListener('click', function () {
        loadPostIntoForm(post);
      });

      const deleteBtn = UI.el('button', 'btn btn-danger btn-sm', 'Delete');
      deleteBtn.type = 'button';
      deleteBtn.addEventListener('click', function () {
        const deleted = Store.deletePost(post.id);
        if (deleted.ok) {
          if (postIdInput.value === post.id) {
            resetPostForm();
          }
          renderPostList();
          showFeedback(postFeedback, 'Deleted update "' + post.title + '".', false);
        } else {
          showFeedback(postFeedback, deleted.error || 'Could not delete update.', true);
        }
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      card.appendChild(actions);
      postListEl.appendChild(card);
    });
  }

  function renderOrdersList() {
    if (!ordersContainerEl) {
      return;
    }
    const result = Store.getOrders();
    ordersContainerEl.replaceChildren();

    if (!result.ok) {
      if (ordersTabCount) {
        ordersTabCount.textContent = '0';
      }
      ordersContainerEl.appendChild(
        UI.createErrorState(
          'Order storage is corrupted',
          result.error,
          'Clear Corrupted Orders',
          function () {
            Store.clearOrders();
            renderOrdersList();
            showToast('Cleared corrupted order storage.');
          }
        )
      );
      return;
    }

    if (ordersTabCount) {
      ordersTabCount.textContent = String(result.items.length);
    }

    if (result.items.length === 0) {
      ordersContainerEl.appendChild(
        UI.createEmptyState(
          'No customer orders yet',
          'Add items to the Brew Bag on index.html and submit a demo order to review and approve incoming orders here.'
        )
      );
      return;
    }

    const wrap = UI.el('div', 'orders-table-wrap');
    const table = UI.el('table', 'orders-table');

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    ['Order ID', 'Date / Time', 'Items Ordered', 'Total', 'Status', 'Actions'].forEach(function (col) {
      const th = UI.el('th', '', col);
      th.scope = 'col';
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    result.items.forEach(function (order) {
      const tr = document.createElement('tr');

      const idCell = document.createElement('td');
      idCell.appendChild(UI.el('strong', '', order.id));

      const dateCell = UI.el('td', '', formatOrderTimestamp(order.createdAt));

      const itemsCell = document.createElement('td');
      const itemsList = UI.el('ul', 'order-items-cell');
      order.items.forEach(function (row) {
        itemsList.appendChild(UI.el('li', '', row.name + ' x' + row.qty));
      });
      itemsCell.appendChild(itemsList);

      const totalCell = document.createElement('td');
      totalCell.appendChild(UI.el('strong', '', S.formatIDR(order.total)));

      const statusCell = document.createElement('td');
      const isFinished = order.status === 'Finished';
      const badgeClass = isFinished ? 'status-badge status-badge--finished' : 'status-badge status-badge--pending';
      statusCell.appendChild(UI.el('span', badgeClass, order.status));

      const actionCell = document.createElement('td');
      const finishBtn = UI.el('button', isFinished ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm', isFinished ? 'Completed' : 'Finish Order');
      finishBtn.type = 'button';
      finishBtn.disabled = isFinished;
      if (!isFinished) {
        finishBtn.addEventListener('click', function () {
          const updated = Store.finishOrder(order.id);
          if (updated.ok) {
            renderOrdersList();
            showToast('Order ' + order.id + ' marked as Finished.');
          } else {
            showToast(updated.error || 'Could not update order.');
          }
        });
      }
      actionCell.appendChild(finishBtn);

      tr.appendChild(idCell);
      tr.appendChild(dateCell);
      tr.appendChild(itemsCell);
      tr.appendChild(totalCell);
      tr.appendChild(statusCell);
      tr.appendChild(actionCell);
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    wrap.appendChild(table);
    ordersContainerEl.appendChild(wrap);
  }

  function renderWorkspace(withLoading) {
    if (withLoading) {
      productListEl.replaceChildren(UI.createLoadingState('Reading products from browser localStorage...'));
      postListEl.replaceChildren(UI.createLoadingState('Reading updates from browser localStorage...'));
      if (ordersContainerEl) {
        ordersContainerEl.replaceChildren(UI.createLoadingState('Reading customer orders from browser localStorage...'));
      }
      window.setTimeout(function () {
        renderProductList();
        renderPostList();
        renderOrdersList();
      }, 450);
      return;
    }
    renderProductList();
    renderPostList();
    renderOrdersList();
  }

  fillDemoBtn.addEventListener('click', function () {
    loginEmail.value = DEMO_EMAIL;
    loginPassphrase.value = DEMO_PASSPHRASE;
    clearFeedback(loginFeedback);
    loginForm.querySelector('button[type="submit"]').focus();
  });

  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const email = S.sanitizeText(loginEmail.value, 80).toLowerCase();
    const pass = S.sanitizeText(loginPassphrase.value, 64);

    if (email !== DEMO_EMAIL || pass !== DEMO_PASSPHRASE) {
      showFeedback(
        loginFeedback,
        'Enter the public demo credentials shown above (demo@terrakopi.local / terrakopi-demo).',
        true
      );
      return;
    }

    clearFeedback(loginFeedback);
    setSignedIn(true);
  });

  logoutBtn.addEventListener('click', function () {
    setSignedIn(false);
    loginForm.reset();
    window.scrollTo(0, 0);
    loginEmail.focus();
  });

  tabProducts.addEventListener('click', function () {
    activateTab('products');
  });

  tabPosts.addEventListener('click', function () {
    activateTab('posts');
  });

  if (tabOrders) {
    tabOrders.addEventListener('click', function () {
      activateTab('orders');
      renderOrdersList();
    });
  }

  productForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const editingId = productIdInput.value || null;
    const saved = Store.upsertProduct(
      {
        name: productNameInput.value,
        category: productCategoryInput.value,
        price: productPriceInput.value,
        origin: productOriginInput.value,
        weight: productWeightInput.value,
        image: productImageInput.value,
        description: productDescInput.value,
        featured: productFeaturedInput.checked
      },
      editingId
    );

    if (!saved.ok) {
      showFeedback(productFeedback, saved.errors.join(' '), true);
      return;
    }

    resetProductForm();
    renderProductList();
    showFeedback(
      productFeedback,
      (editingId ? 'Updated "' : 'Added "') + saved.item.name + '". Changes are live on index.html.',
      false
    );
  });

  productCancelBtn.addEventListener('click', function () {
    resetProductForm();
    clearFeedback(productFeedback);
  });

  postForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const editingId = postIdInput.value || null;
    const saved = Store.upsertPost(
      {
        title: postTitleInput.value,
        category: postCategoryInput.value,
        date: postDateInput.value,
        excerpt: postExcerptInput.value
      },
      editingId
    );

    if (!saved.ok) {
      showFeedback(postFeedback, saved.errors.join(' '), true);
      return;
    }

    resetPostForm();
    renderPostList();
    showFeedback(
      postFeedback,
      (editingId ? 'Updated "' : 'Published "') + saved.item.title + '". Changes are live on index.html.',
      false
    );
  });

  postCancelBtn.addEventListener('click', function () {
    resetPostForm();
    clearFeedback(postFeedback);
  });

  previewLoadingBtn.addEventListener('click', function () {
    renderWorkspace(true);
  });

  simulateCorruptBtn.addEventListener('click', function () {
    try {
      window.localStorage.setItem(Store.KEYS.products, '{corrupted_json');
      renderProductList();
      showFeedback(
        productFeedback,
        'Simulated corrupted localStorage JSON. Click "Restore Valid Demo Data" to test recovery.',
        true
      );
    } catch (err) {
      showFeedback(productFeedback, 'Unable to modify localStorage in this browser context.', true);
    }
  });

  resetDemoBtn.addEventListener('click', function () {
    Store.resetDemoData();
    resetProductForm();
    resetPostForm();
    renderWorkspace(false);
    showFeedback(productFeedback, 'Restored default TerraKopi products and microblog updates.', false);
  });

  // Sync incoming storefront orders and edits across browser tabs.
  window.addEventListener('storage', function (event) {
    if (!isSignedIn()) {
      return;
    }
    if (event.key === Store.KEYS.orders || event.key === null) {
      renderOrdersList();
    }
    if (event.key === Store.KEYS.products || event.key === Store.KEYS.posts || event.key === null) {
      renderProductList();
      renderPostList();
    }
  });

  postDateInput.value = new Date().toISOString().slice(0, 10);
  syncAuthView(isSignedIn());
})();
