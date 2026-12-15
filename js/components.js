(function () {
  'use strict';

  function tr(key, fallback) {
    if (window.TerraKopiI18n && typeof window.TerraKopiI18n.t === 'function') {
      const value = window.TerraKopiI18n.t(key);
      if (value) {
        return value;
      }
    }
    return fallback;
  }

  function getLocalizedProduct(product) {
    if (window.TerraKopiI18n && typeof window.TerraKopiI18n.localizeProduct === 'function') {
      return window.TerraKopiI18n.localizeProduct(product);
    }
    return Object.assign({}, product, { categoryLabel: product.category });
  }

  function getLocalizedPost(post) {
    if (window.TerraKopiI18n && typeof window.TerraKopiI18n.localizePost === 'function') {
      return window.TerraKopiI18n.localizePost(post);
    }
    return Object.assign({}, post, { categoryLabel: post.category });
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (typeof text === 'string') {
      node.textContent = text;
    }
    return node;
  }

  function createLoadingState(message) {
    const box = el('div', 'state-panel state-panel--loading');
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');

    const row = el('div', 'loading-row');
    const spinner = el('span', 'spinner');
    spinner.setAttribute('aria-hidden', 'true');
    const label = el('span', '', message || tr('catalog.loading', 'Loading TerraKopi catalog...'));

    row.appendChild(spinner);
    row.appendChild(label);
    box.appendChild(row);
    return box;
  }

  function createEmptyState(title, detail, actionLabel, onAction) {
    const box = el('div', 'state-panel');
    box.appendChild(el('h3', '', title));
    box.appendChild(el('p', 'section-lead', detail));

    if (actionLabel && typeof onAction === 'function') {
      const btn = el('button', 'btn btn-secondary', actionLabel);
      btn.type = 'button';
      btn.addEventListener('click', onAction);
      box.appendChild(btn);
    }
    return box;
  }

  function createErrorState(title, detail, actionLabel, onAction) {
    const box = el('div', 'state-panel state-panel--error');
    box.setAttribute('role', 'alert');
    box.appendChild(el('h3', '', title));
    box.appendChild(el('p', '', detail));

    if (actionLabel && typeof onAction === 'function') {
      const btn = el('button', 'btn btn-danger', actionLabel);
      btn.type = 'button';
      btn.addEventListener('click', onAction);
      box.appendChild(btn);
    }
    return box;
  }

  function createProductCard(product, handlers) {
    const S = window.TerraKopiSanitize;
    const view = getLocalizedProduct(product);
    const card = el('article', product.featured ? 'product-card product-card--featured' : 'product-card');

    const media = el('div', 'product-media');
    const img = document.createElement('img');
    img.src = S.sanitizeImagePath(product.image);
    img.alt = view.name;
    img.width = 720;
    img.height = 720;
    img.loading = 'lazy';
    img.decoding = 'async';
    media.appendChild(img);

    const body = el('div', 'product-body');
    const metaRow = el('div', 'product-meta-row');
    const tagClass = product.category === 'Single-Origin Beans' ? 'tag tag--olive' : 'tag';
    metaRow.appendChild(el('span', tagClass, view.categoryLabel));
    metaRow.appendChild(el('span', 'product-price', S.formatIDR(product.price)));

    const title = el('h3', 'product-title', view.name);
    const origin = el('p', 'product-origin', view.origin + ' | ' + view.weight);
    const desc = el('p', 'product-desc', view.description);

    const actions = el('div', 'product-actions');
    const addBtn = el('button', 'btn btn-primary', tr('catalog.addToBag', 'Add to Bag'));
    addBtn.type = 'button';
    addBtn.addEventListener('click', function () {
      handlers.onAddToBag(product);
    });

    const detailBtn = el('button', 'btn btn-secondary', tr('catalog.viewNotes', 'View Notes'));
    detailBtn.type = 'button';
    detailBtn.addEventListener('click', function () {
      handlers.onViewDetails(product, detailBtn);
    });

    actions.appendChild(addBtn);
    actions.appendChild(detailBtn);

    body.appendChild(metaRow);
    body.appendChild(title);
    body.appendChild(origin);
    body.appendChild(desc);
    body.appendChild(actions);

    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  function createPostCard(post, onRead) {
    const view = getLocalizedPost(post);
    const card = el('article', 'post-card');

    const meta = el('div', 'post-meta');
    meta.appendChild(el('span', 'tag', view.categoryLabel));
    const timeEl = el('time', '', post.date);
    timeEl.setAttribute('datetime', post.date);
    meta.appendChild(timeEl);

    const title = el('h3', 'post-title', view.title);
    const excerpt = el('p', 'post-excerpt', view.excerpt);

    const footer = el('div', 'post-footer');
    const readBtn = el('button', 'btn btn-secondary btn-sm', tr('updates.readUpdate', 'Read Update'));
    readBtn.type = 'button';
    readBtn.addEventListener('click', function () {
      onRead(post, readBtn);
    });
    footer.appendChild(readBtn);

    card.appendChild(meta);
    card.appendChild(title);
    card.appendChild(excerpt);
    card.appendChild(footer);
    return card;
  }

  function createDialogController(backdropEl, closeButtonEl, onClose) {
    let returnFocusEl = null;

    function isOpen() {
      return !backdropEl.hidden;
    }

    function open(triggerEl) {
      returnFocusEl = triggerEl || document.activeElement;
      backdropEl.hidden = false;
      document.body.style.overflow = 'hidden';
      if (closeButtonEl) {
        closeButtonEl.focus();
      }
    }

    function close() {
      if (backdropEl.hidden) {
        return;
      }
      backdropEl.hidden = true;
      document.body.style.overflow = '';
      if (typeof onClose === 'function') {
        onClose();
      }
      if (returnFocusEl && typeof returnFocusEl.focus === 'function') {
        returnFocusEl.focus();
      }
    }

    backdropEl.addEventListener('click', function (event) {
      if (event.target === backdropEl) {
        close();
      }
    });

    if (closeButtonEl) {
      closeButtonEl.addEventListener('click', close);
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen()) {
        event.preventDefault();
        close();
      }
    });

    return { open: open, close: close, isOpen: isOpen };
  }

  window.TerraKopiUI = {
    el: el,
    createLoadingState: createLoadingState,
    createEmptyState: createEmptyState,
    createErrorState: createErrorState,
    createProductCard: createProductCard,
    createPostCard: createPostCard,
    createDialogController: createDialogController
  };
})();
