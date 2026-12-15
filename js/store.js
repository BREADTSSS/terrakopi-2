(function () {
  'use strict';

  const KEYS = {
    products: 'terrakopi_products_v1',
    posts: 'terrakopi_posts_v1',
    cart: 'terrakopi_cart_v1',
    demoAuth: 'terrakopi_demo_session_v1'
  };

  const DEFAULT_PRODUCTS = [
    {
      id: 'prod-toraja-sapan',
      name: 'Toraja Sapan Washed',
      category: 'Single-Origin Beans',
      price: 19.5,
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
      price: 18.0,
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
      price: 20.0,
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
      price: 38.0,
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
      price: 64.0,
      origin: 'Matte 304 stainless steel, walnut grip',
      weight: '600ml Stovetop',
      description: 'Narrow spout geometry produces a steady vertical water stream for repeatable bloom saturation without wrist strain.',
      image: './assets/images/product-kettle.jpg',
      featured: false
    }
  ];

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
    return readCollection(KEYS.products, DEFAULT_PRODUCTS, validateStoredProduct);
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
    getProducts: getProducts,
    upsertProduct: upsertProduct,
    deleteProduct: deleteProduct,
    getPosts: getPosts,
    upsertPost: upsertPost,
    deletePost: deletePost,
    resetDemoData: resetDemoData,
    getCart: getCart,
    saveCart: saveCart
  };
})();
