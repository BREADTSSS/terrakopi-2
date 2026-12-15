(function () {
  'use strict';

  const ALLOWED_CATEGORIES = ['Single-Origin Beans', 'Brew Gear'];
  const ALLOWED_POST_CATEGORIES = ['Roast Log', 'Brew Guide', 'Origin Note'];
  const SAFE_IMAGE_PATHS = [
    './assets/images/product-toraja.jpg',
    './assets/images/product-gayo.jpg',
    './assets/images/product-kintamani.jpg',
    './assets/images/product-dripper.jpg',
    './assets/images/product-kettle.jpg',
    './assets/images/hero-pour-over.jpg'
  ];

  const HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '`': '&#96;'
  };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"'`]/g, function (char) {
      return HTML_ESCAPE_MAP[char];
    });
  }

  // Strip control characters and collapse runs of whitespace while keeping user text readable.
  function sanitizeText(value, maxLength) {
    if (typeof value !== 'string') {
      return '';
    }
    const cleaned = value
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return typeof maxLength === 'number' ? cleaned.slice(0, maxLength) : cleaned;
  }

  function sanitizePrice(value) {
    const num = typeof value === 'number' ? value : Number.parseFloat(String(value));
    if (!Number.isFinite(num) || num < 0 || num > 100000000) {
      return null;
    }
    return Math.round(num);
  }

  function sanitizeImagePath(value) {
    const trimmed = sanitizeText(value, 160);
    if (SAFE_IMAGE_PATHS.includes(trimmed)) {
      return trimmed;
    }
    // Allow relative ./assets/images/*.jpg|png|webp paths only; reject protocols and traversal.
    if (/^\.\/assets\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(trimmed)) {
      return trimmed;
    }
    return './assets/images/product-toraja.jpg';
  }

  function sanitizeDate(value) {
    const trimmed = sanitizeText(value, 20);
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    return new Date().toISOString().slice(0, 10);
  }

  function validateProductInput(raw) {
    const errors = [];
    const name = sanitizeText(raw && raw.name, 80);
    const category = sanitizeText(raw && raw.category, 40);
    const origin = sanitizeText(raw && raw.origin, 80);
    const weight = sanitizeText(raw && raw.weight, 40);
    const description = sanitizeText(raw && raw.description, 260);
    const price = sanitizePrice(raw && raw.price);
    const image = sanitizeImagePath(raw && raw.image);
    const featured = Boolean(raw && raw.featured);

    if (name.length < 2) {
      errors.push('Product name must be at least 2 characters.');
    }
    if (!ALLOWED_CATEGORIES.includes(category)) {
      errors.push('Choose a valid category (Single-Origin Beans or Brew Gear).');
    }
    if (price === null) {
      errors.push('Price must be a non-negative IDR amount up to 100000000.');
    }
    if (origin.length < 2) {
      errors.push('Origin or material detail must be at least 2 characters.');
    }
    if (description.length < 10) {
      errors.push('Description must be at least 10 characters.');
    }

    return {
      valid: errors.length === 0,
      errors: errors,
      data: {
        name: name,
        category: ALLOWED_CATEGORIES.includes(category) ? category : ALLOWED_CATEGORIES[0],
        price: price === null ? 0 : price,
        origin: origin,
        weight: weight || '250g',
        description: description,
        image: image,
        featured: featured
      }
    };
  }

  function validatePostInput(raw) {
    const errors = [];
    const title = sanitizeText(raw && raw.title, 100);
    const category = sanitizeText(raw && raw.category, 40);
    const date = sanitizeDate(raw && raw.date);
    const excerpt = sanitizeText(raw && raw.excerpt, 320);

    if (title.length < 4) {
      errors.push('Update title must be at least 4 characters.');
    }
    if (!ALLOWED_POST_CATEGORIES.includes(category)) {
      errors.push('Choose a valid update tag.');
    }
    if (excerpt.length < 12) {
      errors.push('Excerpt must be at least 12 characters.');
    }

    return {
      valid: errors.length === 0,
      errors: errors,
      data: {
        title: title,
        category: ALLOWED_POST_CATEGORIES.includes(category) ? category : ALLOWED_POST_CATEGORIES[0],
        date: date,
        excerpt: excerpt
      }
    };
  }

  function safeJsonParse(rawString) {
    if (typeof rawString !== 'string' || rawString.trim() === '') {
      return { ok: true, value: null, empty: true };
    }
    try {
      const parsed = JSON.parse(rawString);
      return { ok: true, value: parsed, empty: false };
    } catch (err) {
      return { ok: false, value: null, error: 'Stored JSON is malformed or tampered with.' };
    }
  }

  function formatIDR(amount) {
    const safe = sanitizePrice(amount);
    const rounded = safe === null ? 0 : safe;
    const formatted = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return 'Rp ' + formatted;
  }

  window.TerraKopiSanitize = {
    ALLOWED_CATEGORIES: ALLOWED_CATEGORIES,
    ALLOWED_POST_CATEGORIES: ALLOWED_POST_CATEGORIES,
    SAFE_IMAGE_PATHS: SAFE_IMAGE_PATHS,
    escapeHtml: escapeHtml,
    sanitizeText: sanitizeText,
    sanitizePrice: sanitizePrice,
    sanitizeImagePath: sanitizeImagePath,
    sanitizeDate: sanitizeDate,
    validateProductInput: validateProductInput,
    validatePostInput: validatePostInput,
    safeJsonParse: safeJsonParse,
    formatIDR: formatIDR
  };
})();
