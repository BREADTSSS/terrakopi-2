(function () {
  'use strict';

  const KEYS = {
    products: 'terrakopi_products_v1',
    posts: 'terrakopi_posts_v1',
    cart: 'terrakopi_cart_v1',
    orders: 'terrakopi_orders_v1',
    demoAuth: 'terrakopi_demo_session_v1'
  };

  const ALLOWED_ORDER_STATUSES = ['Pending', 'Finished'];
  const LEGACY_USD_THRESHOLD = 1000;
  const LEGACY_USD_TO_IDR_RATE = 15500;

  const DEFAULT_PRODUCTS = [
    {
      id: 'prod-toraja-sapan',
      name: 'Toraja Sapan Washed',
      category: 'Single-Origin Beans',
      price: 145000,
      origin: 'North Toraja, South Sulawesi (1,650 MASL)',
      weight: '250g Whole Bean',
      description: 'Weekly small-batch filter roast with dark cacao, roasted hazelnut, and a clean tamarind finish suited to V60 and flat-bottom drippers.',
      image: './assets/images/product-toraja.jpg',
      featured: true
    },
    {
      id: 'prod-gayo-pantang',
      name: 'Aceh Gayo Pantang Musara',
      category: 'Single-Origin Beans',
      price: 138000,
      origin: 'Bener Meriah, Aceh (1,550 MASL)',
      weight: '250g Whole Bean',
      description: 'Wet-hulled highland Arabica offering sweet cedar spice, dried fig, and balanced body that stays clear as the cup cools at your desk.',
      image: './assets/images/product-gayo.jpg',
      featured: false
    },
    {
      id: 'prod-kintamani-citrus',
      name: 'Bali Kintamani Natural',
      category: 'Single-Origin Beans',
      price: 152000,
      origin: 'Bangli Highlands, Bali (1,450 MASL)',
      weight: '250g Whole Bean',
      description: 'Volcanic soil lot dried on raised beds, bringing candied mandarin, jasmine tea aromatics, and crisp morning acidity.',
      image: './assets/images/product-kintamani.jpg',
      featured: false
    },
    {
      id: 'prod-stoneware-dripper',
      name: 'Ribbed Stoneware Dripper 02',
      category: 'Brew Gear',
      price: 265000,
      origin: 'Wheel-thrown Java stoneware, terracotta rim',
      weight: '1 to 2 Cups',
      description: 'High-fire speckled clay retains brew temperature evenly, with interior spiral ribs that prevent filter stall during slow pours.',
      image: './assets/images/product-dripper.jpg',
      featured: false
    },
    {
      id: 'prod-gooseneck-kettle',
      name: 'Counterbalance Gooseneck Kettle',
      category: 'Brew Gear',
      price: 490000,
      origin: 'Matte 304 stainless steel, walnut grip',
      weight: '600ml Stovetop',
      description: 'Narrow spout geometry produces a steady vertical water stream for repeatable bloom saturation without wrist strain.',
      image: './assets/images/product-kettle.jpg',
      featured: false
    }
  ];

  const SEED_PRICE_MAP = DEFAULT_PRODUCTS.reduce(function (acc, item) {
    acc[item.id] = item.price;
    return acc;
  }, {});

  const DEFAULT_POSTS = [
    {
      id: 'post-roast-schedule',
      title: 'Tuesday Roast Window: Toraja Lot 14 Now Packing',
      category: 'Roast Log',
      date: '2026-12-10',
      excerpt: 'This week we dropped Toraja Sapan at 203 C with 14.5% development time to keep the cacao sweetness clear for filter brewing. Rest bags 5 days before opening.'
    },
    {
      id: 'post-desk-recipe',
      title: 'A 3-Minute 1:16 Pour-Over Recipe Between Standups',
      category: 'Brew Guide',
      date: '2026-12-03',
      excerpt: 'Use 15g medium-fine Gayo beans and 240g water at 93 C. Bloom 45g for 35 seconds, then pour in two gentle concentric stages finishing around 2:45.'
    },
    {
      id: 'post-kiln-batch',
      title: 'Winter Stoneware Kiln Firing Complete in Yogyakarta',
      category: 'Origin Note',
      date: '2026-11-24',
      excerpt: 'Forty new 02 cone drippers finished reduction firing this week. Each piece shows slight natural iron flecking from local clay bodies.'
    }
  ];

  function cloneDefaults(list) {
    return list.map(function (item) {
      return Object.assign({}, item);
    });
  }

  function makeId(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function makeOrderId(existingOrders) {
    const used = new Set(
      (existingOrders || []).map(function (order) {
        return order.id;
      })
    );
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const candidate = '#TK-' + code;
      if (!used.has(candidate)) {
        return candidate;
      }
    }
    return '#TK-' + String(Date.now()).slice(-4);
  }

  function convertLegacyUsdPrice(productId, rawPrice) {
    if (Object.prototype.hasOwnProperty.call(SEED_PRICE_MAP, productId)) {
      return SEED_PRICE_MAP[productId];
    }
    return Math.round((rawPrice * LEGACY_USD_TO_IDR_RATE) / 1000) * 1000;
  }

  function formatIDR(amount) {
    const S = window.TerraKopiSanitize;
    if (S && typeof S.formatIDR === 'function') {
      return S.formatIDR(amount);
    }
    const num = Number(amount);
    const rounded = Number.isFinite(num) && num >= 0 ? Math.round(num) : 0;
    return 'Rp ' + String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function validateStoredProduct(item) {
    if (!item || typeof item !== 'object') {
      return null;
    }
    const S = window.TerraKopiSanitize;
    const check = S.validateProductInput(item);
    if (!check.valid) {
      return null;
    }
    const id = S.sanitizeText(item.id, 60) || makeId('prod');
    return Object.assign({ id: id }, check.data);
  }

  function validateStoredPost(item) {
    if (!item || typeof item !== 'object') {
      return null;
    }
    const S = window.TerraKopiSanitize;
    const check = S.validatePostInput(item);
    if (!check.valid) {
      return null;
    }
    const id = S.sanitizeText(item.id, 60) || makeId('post');
    return Object.assign({ id: id }, check.data);
  }

  function validateStoredOrderItem(row) {
    if (!row || typeof row !== 'object') {
      return null;
    }
    const S = window.TerraKopiSanitize;
    const name = S.sanitizeText(row.name, 80);
    const productId = S.sanitizeText(row.productId, 60);
    const qty = Number(row.qty);
    const price = S.sanitizePrice(row.price);
    if (!name || !Number.isInteger(qty) || qty < 1 || qty > 99 || price === null) {
      return null;
    }
    return {
      productId: productId || 'item',
      name: name,
      qty: qty,
      price: price
    };
  }

  function validateStoredOrder(order) {
    if (!order || typeof order !== 'object' || !Array.isArray(order.items)) {
      return null;
    }
    const S = window.TerraKopiSanitize;
    const id = S.sanitizeText(order.id, 24);
    const createdAt = S.sanitizeText(order.createdAt, 40) || new Date().toISOString();
    const status = ALLOWED_ORDER_STATUSES.includes(order.status) ? order.status : 'Pending';
    const items = [];
    for (let i = 0; i < order.items.length; i += 1) {
      const validRow = validateStoredOrderItem(order.items[i]);
      if (validRow) {
        items.push(validRow);
      }
    }
    const total = S.sanitizePrice(order.total);
    if (!id || items.length === 0 || total === null) {
      return null;
    }
    return {
      id: id,
      createdAt: createdAt,
      items: items,
      total: total,
      status: status
    };
  }

  function readCollection(key, defaults, itemValidator) {
    const S = window.TerraKopiSanitize;
    let raw;
    try {
      raw = window.localStorage.getItem(key);
    } catch (err) {
      return {
        ok: false,
        items: [],
        error: 'Browser storage is unavailable in this window. Enable localStorage to manage demo data.'
      };
    }

    if (raw === null) {
      const seeded = cloneDefaults(defaults);
      writeCollection(key, seeded);
      return { ok: true, items: seeded, seeded: true };
    }

    const parsed = S.safeJsonParse(raw);
    if (!parsed.ok || !Array.isArray(parsed.value)) {
      return {
        ok: false,
        items: [],
        corrupted: true,
        error: 'Saved browser data could not be read because the JSON was corrupted or modified.'
      };
    }

    const sanitized = [];
    for (let i = 0; i < parsed.value.length; i += 1) {
      const validItem = itemValidator(parsed.value[i]);
      if (validItem) {
        sanitized.push(validItem);
      }
    }

    if (parsed.value.length > 0 && sanitized.length === 0) {
      return {
        ok: false,
        items: [],
        corrupted: true,
        error: 'Stored entries failed schema validation and were blocked from rendering.'
      };
    }

    return { ok: true, items: sanitized };
  }

  function writeCollection(key, items) {
    try {
      window.localStorage.setItem(key, JSON.stringify(items));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: 'Could not save changes to browser localStorage.' };
    }
  }

  function getProducts() {
    const result = readCollection(KEYS.products, DEFAULT_PRODUCTS, validateStoredProduct);
    if (!result.ok || result.items.length === 0) {
      return result;
    }

    // Auto-migrate legacy USD-scale prices (< 1000) to IDR without manual cache clearing.
    let migrated = false;
    const normalized = result.items.map(function (item) {
      if (item.price > 0 && item.price < LEGACY_USD_THRESHOLD) {
        migrated = true;
        return Object.assign({}, item, {
          price: convertLegacyUsdPrice(item.id, item.price)
        });
      }
      return item;
    });

    if (migrated) {
      saveProducts(normalized);
      return { ok: true, items: normalized, migrated: true };
    }
    return result;
  }

  function saveProducts(items) {
    return writeCollection(KEYS.products, items);
  }

  function upsertProduct(productInput, existingId) {
    const S = window.TerraKopiSanitize;
    const result = S.validateProductInput(productInput);
    if (!result.valid) {
      return { ok: false, errors: result.errors };
    }

    const current = getProducts();
    const list = current.ok ? current.items : [];
    const targetId = existingId ? S.sanitizeText(existingId, 60) : makeId('prod');
    const record = Object.assign({ id: targetId }, result.data);

    // Keep at most one featured flagship card so the bento span stays intentional.
    if (record.featured) {
      for (let i = 0; i < list.length; i += 1) {
        if (list[i].id !== targetId) {
          list[i].featured = false;
        }
      }
    }

    const idx = list.findIndex(function (p) {
      return p.id === targetId;
    });
    if (idx >= 0) {
      list[idx] = record;
    } else {
      list.unshift(record);
    }

    const saved = saveProducts(list);
    if (!saved.ok) {
      return { ok: false, errors: [saved.error] };
    }
    return { ok: true, item: record, items: list };
  }

  function deleteProduct(id) {
    const current = getProducts();
    if (!current.ok) {
      return { ok: false, error: current.error };
    }
    const next = current.items.filter(function (p) {
      return p.id !== id;
    });
    const saved = saveProducts(next);
    return saved.ok ? { ok: true, items: next } : { ok: false, error: saved.error };
  }

  function getPosts() {
    return readCollection(KEYS.posts, DEFAULT_POSTS, validateStoredPost);
  }

  function savePosts(items) {
    return writeCollection(KEYS.posts, items);
  }

  function upsertPost(postInput, existingId) {
    const S = window.TerraKopiSanitize;
    const result = S.validatePostInput(postInput);
    if (!result.valid) {
      return { ok: false, errors: result.errors };
    }

    const current = getPosts();
    const list = current.ok ? current.items : [];
    const targetId = existingId ? S.sanitizeText(existingId, 60) : makeId('post');
    const record = Object.assign({ id: targetId }, result.data);

    const idx = list.findIndex(function (p) {
      return p.id === targetId;
    });
    if (idx >= 0) {
      list[idx] = record;
    } else {
      list.unshift(record);
    }

    const saved = savePosts(list);
    if (!saved.ok) {
      return { ok: false, errors: [saved.error] };
    }
    return { ok: true, item: record, items: list };
  }

  function deletePost(id) {
    const current = getPosts();
    if (!current.ok) {
      return { ok: false, error: current.error };
    }
    const next = current.items.filter(function (p) {
      return p.id !== id;
    });
    const saved = savePosts(next);
    return saved.ok ? { ok: true, items: next } : { ok: false, error: saved.error };
  }

  function getOrders() {
    const S = window.TerraKopiSanitize;
    let raw;
    try {
      raw = window.localStorage.getItem(KEYS.orders);
    } catch (err) {
      return {
        ok: false,
        items: [],
        error: 'Browser storage is unavailable in this window.'
      };
    }

    if (raw === null) {
      return { ok: true, items: [] };
    }

    const parsed = S.safeJsonParse(raw);
    if (!parsed.ok || !Array.isArray(parsed.value)) {
      return {
        ok: false,
        items: [],
        corrupted: true,
        error: 'Saved order data could not be read because the JSON was corrupted.'
      };
    }

    const sanitized = [];
    for (let i = 0; i < parsed.value.length; i += 1) {
      const validOrder = validateStoredOrder(parsed.value[i]);
      if (validOrder) {
        sanitized.push(validOrder);
      }
    }

    if (parsed.value.length > 0 && sanitized.length === 0) {
      return {
        ok: false,
        items: [],
        corrupted: true,
        error: 'Stored order records failed validation and were blocked from rendering.'
      };
    }

    // Auto-migrate legacy USD-scale orders (< 1000) to IDR totals.
    let migrated = false;
    const normalized = sanitized.map(function (order) {
      let orderChanged = false;
      let recomputedTotal = 0;
      const items = order.items.map(function (row) {
        if (row.price > 0 && row.price < LEGACY_USD_THRESHOLD) {
          orderChanged = true;
          migrated = true;
          const nextPrice = convertLegacyUsdPrice(row.productId, row.price);
          recomputedTotal += nextPrice * row.qty;
          return Object.assign({}, row, { price: nextPrice });
        }
        recomputedTotal += row.price * row.qty;
        return row;
      });

      if (orderChanged || (order.total > 0 && order.total < LEGACY_USD_THRESHOLD)) {
        migrated = true;
        return Object.assign({}, order, {
          items: items,
          total: recomputedTotal
        });
      }
      return order;
    });

    if (migrated) {
      writeCollection(KEYS.orders, normalized);
      return { ok: true, items: normalized, migrated: true };
    }

    return { ok: true, items: sanitized };
  }

  function createOrder(rawItems) {
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return { ok: false, error: 'Order must contain at least one item.' };
    }

    const items = [];
    let total = 0;
    for (let i = 0; i < rawItems.length; i += 1) {
      const validRow = validateStoredOrderItem(rawItems[i]);
      if (validRow) {
        items.push(validRow);
        total += validRow.price * validRow.qty;
      }
    }

    if (items.length === 0) {
      return { ok: false, error: 'Order items failed validation.' };
    }

    const existing = getOrders();
    const list = existing.ok ? existing.items : [];
    const record = {
      id: makeOrderId(list),
      createdAt: new Date().toISOString(),
      items: items,
      total: Math.round(total),
      status: 'Pending'
    };

    list.unshift(record);
    const saved = writeCollection(KEYS.orders, list);
    if (!saved.ok) {
      return { ok: false, error: saved.error };
    }
    return { ok: true, order: record, items: list };
  }

  function finishOrder(orderId) {
    const current = getOrders();
    if (!current.ok) {
      return { ok: false, error: current.error };
    }
    let updatedOrder = null;
    const next = current.items.map(function (order) {
      if (order.id === orderId) {
        updatedOrder = Object.assign({}, order, { status: 'Finished' });
        return updatedOrder;
      }
      return order;
    });

    if (!updatedOrder) {
      return { ok: false, error: 'Order was not found.' };
    }

    const saved = writeCollection(KEYS.orders, next);
    if (!saved.ok) {
      return { ok: false, error: saved.error };
    }
    return { ok: true, order: updatedOrder, items: next };
  }

  function clearOrders() {
    return writeCollection(KEYS.orders, []);
  }

  function resetDemoData() {
    saveProducts(cloneDefaults(DEFAULT_PRODUCTS));
    savePosts(cloneDefaults(DEFAULT_POSTS));
    return { ok: true };
  }

  function getCart() {
    const S = window.TerraKopiSanitize;
    try {
      const raw = window.localStorage.getItem(KEYS.cart);
      const parsed = S.safeJsonParse(raw);
      if (!parsed.ok || !Array.isArray(parsed.value)) {
        return [];
      }
      return parsed.value
        .filter(function (row) {
          return row && typeof row.productId === 'string' && Number.isInteger(row.qty) && row.qty > 0 && row.qty <= 99;
        })
        .map(function (row) {
          return { productId: S.sanitizeText(row.productId, 60), qty: row.qty };
        });
    } catch (err) {
      return [];
    }
  }

  function saveCart(cartItems) {
    try {
      window.localStorage.setItem(KEYS.cart, JSON.stringify(cartItems));
    } catch (err) {
      // Ignore storage quota errors for optional demo cart state.
    }
  }

  window.TerraKopiStore = {
    KEYS: KEYS,
    formatIDR: formatIDR,
    getProducts: getProducts,
    upsertProduct: upsertProduct,
    deleteProduct: deleteProduct,
    getPosts: getPosts,
    upsertPost: upsertPost,
    deletePost: deletePost,
    getOrders: getOrders,
    createOrder: createOrder,
    finishOrder: finishOrder,
    clearOrders: clearOrders,
    resetDemoData: resetDemoData,
    getCart: getCart,
    saveCart: saveCart
  };
})();
