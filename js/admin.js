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

  const loginView = document.getElementById('login-view');
  const workspaceView = document.getElementById('workspace-view');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const loginForm = document.getElementById('login-form');
  const loginEmail = document.getElementById('login-email');
  const loginPassphrase = document.getElementById('login-passphrase');
  const loginFeedback = document.getElementById('login-feedback');
  const fillDemoBtn = document.getElementById('fill-demo-btn');

  const tabProducts = document.getElementById('tab-products');
  const tabPosts = document.getElementById('tab-posts');
  const panelProducts = document.getElementById('panel-products');
  const panelPosts = document.getElementById('panel-posts');
  const productsTabCount = document.getElementById('products-tab-count');
  const postsTabCount = document.getElementById('posts-tab-count');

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

  const previewLoadingBtn = document.getElementById('preview-loading-btn');
  const simulateCorruptBtn = document.getElementById('simulate-corrupt-btn');
  const resetDemoBtn = document.getElementById('reset-demo-btn');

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
    const isProducts = tabName === 'products';
    tabProducts.setAttribute('aria-selected', isProducts ? 'true' : 'false');
    tabPosts.setAttribute('aria-selected', isProducts ? 'false' : 'true');
    panelProducts.hidden = !isProducts;
    panelPosts.hidden = isProducts;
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
    productPriceInput.value = product.price.toFixed(2);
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
      header.appendChild(UI.el('strong', '', S.formatUsd(product.price)));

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

  function renderWorkspace(withLoading) {
    if (withLoading) {
      productListEl.replaceChildren(UI.createLoadingState('Reading products from browser localStorage...'));
      postListEl.replaceChildren(UI.createLoadingState('Reading updates from browser localStorage...'));
      window.setTimeout(function () {
        renderProductList();
        renderPostList();
      }, 450);
      return;
    }
    renderProductList();
    renderPostList();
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

  postDateInput.value = new Date().toISOString().slice(0, 10);
  syncAuthView(isSignedIn());
})();
