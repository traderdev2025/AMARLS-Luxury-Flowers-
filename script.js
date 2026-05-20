/**
 * AMARLS — Premium Luxury Flower Shop SPA
 * Vanilla JS | Client-side routing | i18n | Theme | Cart
 */

(function () {
  "use strict";

  /* ─── Configuration (edit WhatsApp number here) ─── */
  const CONFIG = {
    whatsapp: "971581884415",
    currency: { en: "AED", ar: "د.إ" },
    brand: { en: "AMARLS", ar: "أمارلس" },
    email: "hello@amarls.com",
    phone: "+971 58 188 4415",
    sliderAutoplayMs: 4500,
    heroAutoplayMs: 5500,
    social: {
      instagram: "https://www.instagram.com/amarlsflowers",
      facebook: "https://www.facebook.com/amarlsflowers",
      tiktok: "https://www.tiktok.com/@amarlsflowers",
      snapchat: "https://www.snapchat.com/add/amarlsflowers",
    },
    promo: {
      enabled: true,
      dismissDays: 1,
    },
    admin: {
      pin: "2025",
      /** توكن الدخول السري — الرابط: #/owner?token=YOUR_TOKEN */
      token: "amarls-owner-7K9mX",
      maxImageDataKb: 400,
    },
  };

  const CATALOG_STORAGE_KEY = "amarls-catalog-v2";
  const ADMIN_SESSION_KEY = "amarls-admin-session";

  const DEFAULT_STORE_SETTINGS = {
    promo: {
      enabled: true,
      text_ar: "توصيل مجاني + تغليف فاخر على طلبات اليوم",
      text_en: "Free luxury wrapping + same-day delivery on today's orders",
      cta_ar: "تسوق العروض",
      cta_en: "Shop offers",
      link: "#/bouquets",
      coupon: "AMARLS15",
    },
  };

  let storeSettings = JSON.parse(JSON.stringify(DEFAULT_STORE_SETTINGS));

  const carouselRegistry = new Map();
  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ─── Media: صور حسب الفئة داخل assets/images/products/ ─── */
  const MEDIA_EXT = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG", "WEBP", "svg"];
  const mediaCache = new Map();
  const PRODUCTS_MEDIA_ROOT = "assets/images/products";

  /** مجلدات الفئات — أضف الصور داخل كل مجلد */
  const CATEGORY_FOLDERS = {
    bridal: "bridal",
    valentine: "valentine",
    masks: "masks",
    graduation: "graduation",
    "luxury-boxes": "luxury-boxes",
    special: "special",
    "bridal-holders-natural": "bridal-holders-natural",
    "bridal-holders-artificial": "bridal-holders-artificial",
  };

  const CATEGORY_LABELS = {
    bridal: { ar: "باقات العروس", en: "Bridal Bouquets" },
    valentine: { ar: "عيد الحب", en: "Valentine" },
    masks: { ar: "أقنعة الزهور", en: "Flower Masks" },
    graduation: { ar: "حفلة التخرج", en: "Graduation" },
    "luxury-boxes": { ar: "صناديق فاخرة", en: "Luxury Boxes" },
    special: { ar: "مناسبات خاصة", en: "Special Occasions" },
    "bridal-holders-natural": {
      ar: "مسكة عروس ورد طبيعي",
      en: "Bridal Holder — Natural Flowers",
    },
    "bridal-holders-artificial": {
      ar: "مسكة عروس ورد صناعي",
      en: "Bridal Holder — Artificial Flowers",
    },
  };

  const BASE_CATEGORY_PRODUCT_IDS = {
    bridal: [1, 2, 3],
    valentine: [4, 5, 6],
    masks: [7, 8],
    graduation: [9, 10],
    "luxury-boxes": [11, 12, 13],
    special: [14, 15, 16, 17, 18],
    "bridal-holders-natural": [19, 20, 21],
    "bridal-holders-artificial": [22, 23, 24],
  };

  const ARTIF_IMAGE_NUMS = [
    1, 2, 13, 14, 15, 16, 17, 18, 19,
    110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124,
    125, 126, 127, 128, 129, 130, 131, 132, 133,
  ];

  /** صورك الفعلية داخل كل مجلد — يتم ربطها تلقائياً بالمنتجات */
  const BASE_CATEGORY_MEDIA = {
    bridal: [
      "bridal/brid1.jpeg",
      "bridal/brid2.jpeg",
      "bridal/brid3.jpeg",
      "bridal/brid4.jpeg",
      "bridal/brid5.jpeg",
      "bridal/brid6.jpeg",
      "bridal/brid7.jpeg",
    ],
    valentine: [
      "valentine/1.jpg",
      "valentine/2.jpg",
      "valentine/3.jpg",
      "valentine/product-4.jpg",
      "valentine/product-5.jpg",
      "valentine/product-6.jpg",
    ],
    graduation: [
      "graduation/gradu1.jpeg",
      "graduation/gradu2.jpeg",
      "graduation/gradu3.jpeg",
      "graduation/gradu4.jpeg",
    ],
    "luxury-boxes": [
      "luxury-boxes/1.jpg",
      "luxury-boxes/2.jpg",
      "luxury-boxes/3.jpg",
      "luxury-boxes/product-11.jpg",
      "luxury-boxes/product-12.jpg",
      "luxury-boxes/product-13.jpg",
    ],
    "bridal-holders-natural": [
      "bridal-holders-natural/holders1.jpeg",
      "bridal-holders-natural/holders2.jpeg",
      "bridal-holders-natural/holders3.jpeg",
      "bridal-holders-natural/holders4.jpeg",
      "bridal-holders-natural/holders5.jpeg",
      "bridal-holders-natural/holders6.jpeg",
      "bridal-holders-natural/holders7.jpeg",
    ],
    "bridal-holders-artificial": ARTIF_IMAGE_NUMS.map(
      (n) => `bridal-holders-artificial/artif${n}.jpeg`
    ),
    masks: [],
    special: Array.from({ length: 16 }, (_, i) => `special/spec${i + 1}.jpg`),
  };

  let CATEGORY_MEDIA = {};
  let CATEGORY_PRODUCT_IDS = {};
  let PRODUCTS = [];

  const unsplash = (id, w = 1400) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=85`;

  const STOCK = {
    hero: [
      unsplash("1519741497674-8atiiCeH9SQ", 1920),
      unsplash("1518895949257-8f829a9598b8", 1920),
      unsplash("1519379332737-a9e4da4f9c24", 1920),
      unsplash("1523050859641-132d8fd0fd6f", 1920),
    ],
    products: {
      1: unsplash("1519225421980-715cb0215aed"),
      2: unsplash("1465495970617-411e1843bf3e"),
      3: unsplash("1520854227862-f19ccd8e279b"),
      4: unsplash("1518895949257-8f829a9598b8"),
      5: unsplash("1490750967868-88f49a6a6c1c"),
      6: unsplash("1522335788445-27454c09269a"),
      7: unsplash("1487535881099-693109e06544"),
      8: unsplash("1462275649054-aae25fad4f7e"),
      9: unsplash("1496066032595-32eb8b49c4d2"),
      10: unsplash("1478145047-7019ce234398"),
      11: unsplash("1561186252-264dc37dda2d"),
      12: unsplash("1519379332737-a9e4da4f9c24"),
      13: unsplash("1549693572-8fcb9861f5d3"),
      14: unsplash("1513506003909-86589e63c6a4"),
      15: unsplash("1563245242-bdfc39f22a1b"),
      16: unsplash("1526047939-9d13f5d233a4"),
      17: unsplash("1470509679583-7639e2e3f8b6"),
      18: unsplash("1558618666-fcd25c85cd64"),
      19: unsplash("1519225421980-715cb0215aed"),
      20: unsplash("1465495970617-411e1843bf3e"),
      21: unsplash("1520854227862-f19ccd8e279b"),
      22: unsplash("1490750967868-88f49a6a6c1c"),
      23: unsplash("1518895949257-8f829a9598b8"),
      24: unsplash("1522335788445-27454c09269a"),
    },
    gallery: [
      unsplash("1490750967868-88f49a6a6c1c", 900),
      unsplash("1519225421980-715cb0215aed", 900),
      unsplash("1518895949257-8f829a9598b8", 900),
      unsplash("1561186252-264dc37dda2d", 900),
      unsplash("1526047939-9d13f5d233a4", 900),
      unsplash("1519379332737-a9e4da4f9c24", 900),
    ],
    about: unsplash("1515547765038-f89562cc7f2d", 1200),
    logo: null,
  };

  function getProductById(id) {
    return PRODUCTS.find((p) => p.id === Number(id));
  }

  function mediaPathFromFile(relativeFile) {
    return `${PRODUCTS_MEDIA_ROOT}/${relativeFile}`;
  }

  function mediaBaseFromFile(relativeFile) {
    return mediaPathFromFile(relativeFile).replace(/\.[^.]+$/i, "");
  }

  function getCategorySlot(productId, category) {
    const ids = CATEGORY_PRODUCT_IDS[category] || [];
    const slot = ids.indexOf(Number(productId)) + 1;
    return slot > 0 ? slot : 1;
  }

  function categoryFolderPath(category) {
    const folder = CATEGORY_FOLDERS[category];
    return folder ? `${PRODUCTS_MEDIA_ROOT}/${folder}` : PRODUCTS_MEDIA_ROOT;
  }

  function inferCategoryPrice(category, slot) {
    const tiers = {
      bridal: [750, 1200, 1600, 950, 1100, 800, 1450],
      valentine: [250, 390, 550],
      graduation: [140, 260, 220, 310],
      "luxury-boxes": [120, 350, 650],
      masks: [180, 320],
      special: [420, 580, 720, 880, 990],
      "bridal-holders-natural": [420, 580, 750, 490, 530, 610, 690],
      "bridal-holders-artificial": [280, 390, 520],
    };
    const list = tiers[category] || [350];
    const base = list[(slot - 1) % list.length];
    const extra = Math.floor((slot - 1) / list.length) * 75;
    return Math.min(base + extra, 1200);
  }

  function ensureCatalogMedia() {
    let maxId = Math.max(...PRODUCTS.map((p) => p.id), 0);

    Object.entries(CATEGORY_MEDIA).forEach(([category, files]) => {
      if (!files.length) return;

      let ids = [...(CATEGORY_PRODUCT_IDS[category] || [])];

      while (ids.length < files.length) {
        maxId += 1;
        const slot = ids.length + 1;
        const label = CATEGORY_LABELS[category] || { ar: category, en: category };
        PRODUCTS.push({
          id: maxId,
          category,
          price: inferCategoryPrice(category, slot),
          badge: slot === 1 ? { en: "New", ar: "جديد" } : null,
          image: "",
          gallery: [],
          colors: { en: ["As shown"], ar: ["كما في الصورة"] },
          name_en: `${label.en} — Design ${slot}`,
          name_ar: `${label.ar} — تصميم ${slot}`,
          description_en: `Exclusive ${label.en.toLowerCase()} from our atelier collection.`,
          description_ar: `تصميم حصري من مجموعة ${label.ar} في أتيليه أمارلس.`,
          mediaFile: null,
        });
        ids.push(maxId);
      }

      ids = ids.slice(0, files.length);
      CATEGORY_PRODUCT_IDS[category] = ids;

      ids.forEach((id, idx) => {
        const product = PRODUCTS.find((p) => p.id === id);
        if (product) product.mediaFile = files[idx];
      });
    });
  }

  function deepClone(data) {
    return JSON.parse(JSON.stringify(data));
  }

  /** يبقي فقط مسارات الصور الموجودة فعلياً في المجلدات */
  function mergeStoredCategoryMedia(stored) {
    const out = deepClone(BASE_CATEGORY_MEDIA);
    Object.keys(out).forEach((cat) => {
      const allowed = new Set(BASE_CATEGORY_MEDIA[cat] || []);
      if (!allowed.size) return;
      const extras = (stored?.[cat] || []).filter((f) => allowed.has(f));
      if (extras.length) out[cat] = [...new Set([...out[cat], ...extras])];
    });
    return out;
  }

  function getBaseCatalogSnapshot() {
    return {
      version: 2,
      products: deepClone(BASE_PRODUCTS),
      categoryMedia: deepClone(BASE_CATEGORY_MEDIA),
      categoryProductIds: deepClone(BASE_CATEGORY_PRODUCT_IDS),
    };
  }

  function loadCatalogFromStorage() {
    try {
      const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
      if (!raw) return getBaseCatalogSnapshot();
      const parsed = JSON.parse(raw);
      if (!parsed?.products?.length) return getBaseCatalogSnapshot();
      const snap = {
        version: parsed.version || 2,
        products: parsed.products,
        categoryMedia: mergeStoredCategoryMedia(parsed.categoryMedia),
        categoryProductIds: {
          ...deepClone(BASE_CATEGORY_PRODUCT_IDS),
          ...parsed.categoryProductIds,
        },
      };
      loadStoreSettingsFromParsed(parsed.storeSettings);
      return snap;
    } catch {
      return getBaseCatalogSnapshot();
    }
  }

  function persistCatalog() {
    localStorage.setItem(
      CATALOG_STORAGE_KEY,
      JSON.stringify({
        version: 3,
        products: PRODUCTS,
        categoryMedia: CATEGORY_MEDIA,
        categoryProductIds: CATEGORY_PRODUCT_IDS,
        storeSettings,
      })
    );
  }

  function loadStoreSettingsFromParsed(parsed) {
    if (!parsed?.promo) return;
    storeSettings = JSON.parse(
      JSON.stringify({ ...DEFAULT_STORE_SETTINGS, ...parsed, promo: { ...DEFAULT_STORE_SETTINGS.promo, ...parsed.promo } })
    );
  }

  function applyStoreSettings() {
    const p = storeSettings.promo || DEFAULT_STORE_SETTINGS.promo;
    CONFIG.promo.enabled = p.enabled !== false;
    try {
      I18N["promo.text"] = {
        en: p.text_en || DEFAULT_STORE_SETTINGS.promo.text_en,
        ar: p.text_ar || DEFAULT_STORE_SETTINGS.promo.text_ar,
      };
      I18N["promo.cta"] = {
        en: p.cta_en || DEFAULT_STORE_SETTINGS.promo.cta_en,
        ar: p.cta_ar || DEFAULT_STORE_SETTINGS.promo.cta_ar,
      };
      if (p.coupon) {
        I18N["promo.couponHint"] = { en: `Code: ${p.coupon}`, ar: `كود: ${p.coupon}` };
      }
    } catch {
      return;
    }
    const bar = $("#promoBar");
    if (bar) {
      const textEl = bar.querySelector(".promo-bar__text");
      const ctaEl = bar.querySelector(".promo-bar__cta");
      if (textEl) textEl.textContent = t("promo.text");
      if (ctaEl) {
        ctaEl.textContent = t("promo.cta");
        ctaEl.href = p.link || "#/bouquets";
      }
    }
    $$("[data-i18n='promo.text']").forEach((el) => (el.textContent = t("promo.text")));
    $$("[data-i18n='promo.cta']").forEach((el) => {
      el.textContent = t("promo.cta");
      if (el.tagName === "A") el.href = p.link || "#/bouquets";
    });
  }

  function resetCatalogToDefault() {
    localStorage.removeItem(CATALOG_STORAGE_KEY);
    mediaCache.clear();
    storeSettings = JSON.parse(JSON.stringify(DEFAULT_STORE_SETTINGS));
    applyStoreSettings();
    const snap = getBaseCatalogSnapshot();
    PRODUCTS.length = 0;
    PRODUCTS.push(...snap.products);
    Object.keys(CATEGORY_MEDIA).forEach((k) => delete CATEGORY_MEDIA[k]);
    Object.assign(CATEGORY_MEDIA, snap.categoryMedia);
    Object.keys(CATEGORY_PRODUCT_IDS).forEach((k) => delete CATEGORY_PRODUCT_IDS[k]);
    Object.assign(CATEGORY_PRODUCT_IDS, snap.categoryProductIds);
    rebuildCatalog();
  }

  function rebuildCatalog() {
    ensureCatalogMedia();
    enrichCatalog();
    mediaCache.clear();
  }

  function applyCatalogSnapshot(snap) {
    PRODUCTS.length = 0;
    PRODUCTS.push(...snap.products);
    Object.keys(CATEGORY_MEDIA).forEach((k) => delete CATEGORY_MEDIA[k]);
    Object.assign(CATEGORY_MEDIA, mergeStoredCategoryMedia(snap.categoryMedia));
    Object.keys(CATEGORY_PRODUCT_IDS).forEach((k) => delete CATEGORY_PRODUCT_IDS[k]);
    Object.assign(CATEGORY_PRODUCT_IDS, snap.categoryProductIds);
    if (snap.storeSettings) loadStoreSettingsFromParsed(snap.storeSettings);
    rebuildCatalog();
  }

  function suggestMediaPath(category) {
    const folder = CATEGORY_FOLDERS[category] || category;
    const existing = CATEGORY_MEDIA[category] || [];
    const slot = existing.length + 1;
    return `${folder}/${slot}.jpg`;
  }

  function nextProductId() {
    return Math.max(0, ...PRODUCTS.map((p) => p.id)) + 1;
  }

  function productsInCategory(category) {
    const ids = CATEGORY_PRODUCT_IDS[category] || [];
    const ordered = ids.map((id) => getProductById(id)).filter(Boolean);
    const extra = PRODUCTS.filter((p) => p.category === category && !ids.includes(p.id));
    return [...ordered, ...extra];
  }

  function syncCategoryMapsForProduct(product, mediaFile) {
    const cat = product.category;
    if (!CATEGORY_PRODUCT_IDS[cat]) CATEGORY_PRODUCT_IDS[cat] = [];
    if (!CATEGORY_MEDIA[cat]) CATEGORY_MEDIA[cat] = [];
    if (!CATEGORY_PRODUCT_IDS[cat].includes(product.id)) {
      CATEGORY_PRODUCT_IDS[cat].push(product.id);
    }
    const idx = CATEGORY_PRODUCT_IDS[cat].indexOf(product.id);
    if (mediaFile) {
      while (CATEGORY_MEDIA[cat].length <= idx) CATEGORY_MEDIA[cat].push(null);
      CATEGORY_MEDIA[cat][idx] = mediaFile;
      product.mediaFile = mediaFile;
    }
  }

  function removeProductFromCategoryMaps(id) {
    const product = getProductById(id);
    if (!product) return;
    const cat = product.category;
    const ids = CATEGORY_PRODUCT_IDS[cat];
    if (!ids) return;
    const idx = ids.indexOf(id);
    if (idx === -1) return;
    ids.splice(idx, 1);
    if (CATEGORY_MEDIA[cat]) CATEGORY_MEDIA[cat].splice(idx, 1);
  }

  function addCatalogProduct({
    category,
    name_ar,
    name_en,
    price,
    compareAt,
    onOffer,
    mediaFile,
    imageData,
    description_ar,
    description_en,
  }) {
    const id = nextProductId();
    const slot = (CATEGORY_PRODUCT_IDS[category] || []).length + 1;
    const label = CATEGORY_LABELS[category] || { ar: category, en: category };
    const product = {
      id,
      category,
      price: Number(price) || inferCategoryPrice(category, slot),
      badge: null,
      image: "",
      gallery: [],
      colors: { en: ["As shown"], ar: ["كما في الصورة"] },
      name_en: name_en || `${label.en} — Design ${slot}`,
      name_ar: name_ar || `${label.ar} — تصميم ${slot}`,
      description_en:
        description_en || `Exclusive ${label.en.toLowerCase()} from our atelier collection.`,
      description_ar: description_ar || `تصميم حصري من مجموعة ${label.ar} في أتيليه أمارلس.`,
      mediaFile: mediaFile || null,
      imageData: imageData || null,
      compareAt: compareAt || null,
      onOffer: Boolean(onOffer),
    };
    PRODUCTS.push(product);
    syncCategoryMapsForProduct(product, mediaFile);
    persistCatalog();
    rebuildCatalog();
    return product;
  }

  function updateCatalogProduct(id, patch) {
    const product = getProductById(id);
    if (!product) return null;
    Object.assign(product, patch);
    if (patch.mediaFile !== undefined) syncCategoryMapsForProduct(product, patch.mediaFile);
    persistCatalog();
    rebuildCatalog();
    return product;
  }

  function deleteCatalogProduct(id) {
    const numId = Number(id);
    removeProductFromCategoryMaps(numId);
    const idx = PRODUCTS.findIndex((p) => p.id === numId);
    if (idx !== -1) PRODUCTS.splice(idx, 1);
    cart = cart.filter((item) => item.id !== numId);
    wishlist = wishlist.filter((wid) => wid !== numId);
    updateCartUI();
    updateWishlistUI();
    persistCatalog();
    rebuildCatalog();
  }

  function productMediaPaths(productOrId) {
    const product =
      typeof productOrId === "object" ? productOrId : getProductById(productOrId);
    if (!product) return [`${PRODUCTS_MEDIA_ROOT}/imeg1`];

    if (product.imageData) {
      return [product.imageData];
    }

    if (product.mediaFile) {
      return [mediaBaseFromFile(product.mediaFile)];
    }

    const { id, category } = product;
    const folder = categoryFolderPath(category);
    const slot = getCategorySlot(id, category);
    const pad = String(slot).padStart(2, "0");

    return [
      `${folder}/${slot}`,
      `${folder}/${pad}`,
      `${folder}/product-${id}`,
      `${folder}/${id}`,
      `${PRODUCTS_MEDIA_ROOT}/misc/imeg${id}`,
      `${PRODUCTS_MEDIA_ROOT}/imeg${id}`,
      `${PRODUCTS_MEDIA_ROOT}/product-${id}`,
    ];
  }

  function productImageUrl(productOrId) {
    const product =
      typeof productOrId === "object" ? productOrId : getProductById(productOrId);
    if (product?.imageData) return product.imageData;
    if (product?.mediaFile) return mediaPathFromFile(product.mediaFile);
    return `${productMediaPaths(productOrId)[0]}.jpg`;
  }

  function productImageBases(productOrId) {
    return productMediaPaths(productOrId);
  }

  function categoryCoverPaths(category, slot = 1) {
    const files = CATEGORY_MEDIA[category];
    if (files?.[slot - 1]) {
      return [mediaBaseFromFile(files[slot - 1])];
    }
    const folder = categoryFolderPath(category);
    return [`${folder}/${slot}`, `${folder}/${String(slot).padStart(2, "0")}`];
  }

  function categoryCoverUrl(category, slot = 1) {
    const files = CATEGORY_MEDIA[category];
    if (files?.[slot - 1]) return mediaPathFromFile(files[slot - 1]);
    return `${categoryCoverPaths(category, slot)[0]}.jpg`;
  }

  function resolveMediaUrl(bases, fallback, cb) {
    const key = Array.isArray(bases) ? bases.join("|") : bases;
    if (mediaCache.has(key)) {
      cb(mediaCache.get(key));
      return;
    }
    const baseList = Array.isArray(bases) ? bases : [bases];
    const direct = baseList.find((b) => typeof b === "string" && /^data:image\//i.test(b));
    if (direct) {
      mediaCache.set(key, direct);
      cb(direct);
      return;
    }
    let baseIdx = 0;
    let extIdx = 0;

    function tryNext() {
      if (baseIdx >= baseList.length) {
        const url = fallback || baseList[0] + ".svg";
        mediaCache.set(key, url);
        cb(url);
        return;
      }
      const probe = new Image();
      probe.onload = () => {
        mediaCache.set(key, probe.src);
        cb(probe.src);
      };
      probe.onerror = () => {
        extIdx++;
        if (extIdx >= MEDIA_EXT.length) {
          extIdx = 0;
          baseIdx++;
        }
        tryNext();
      };
      probe.src = `${baseList[baseIdx]}.${MEDIA_EXT[extIdx]}`;
    }
    tryNext();
  }

  function mediaImgTag({ bases, fallback, alt, className = "media-img", loading = "lazy", sizes, src }) {
    const baseList = Array.isArray(bases) ? bases : [bases];
    const sizesAttr = sizes ? ` sizes="${sizes}"` : "";
    const initialSrc =
      src ||
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'%3E%3C/svg%3E";
    return `<img class="${className}" alt="${alt}" loading="${loading}" decoding="async"${sizesAttr}
      data-media-bases="${baseList.join("|")}"
      data-media-fallback="${fallback || ""}"
      ${src ? 'data-known-local="1"' : ""}
      src="${initialSrc}" width="400" height="500">`;
  }

  function enrichCatalog() {
    PRODUCTS.forEach((p) => {
      p.imageBases = productImageBases(p);
      p.imageSrc = productImageUrl(p);
      p.imageFallback = p.mediaFile || p.imageData ? "" : "";
      p.galleryBases = p.imageData
        ? [p.imageData]
        : p.mediaFile
          ? [mediaBaseFromFile(p.mediaFile)]
          : [...p.imageBases];
      p.categoryFolder = categoryFolderPath(p.category);
      p.categorySlot = getCategorySlot(p.id, p.category);
    });

    HERO_SLIDES.forEach((slide, i) => {
      const cat = slide.category;
      const slot = slide.coverSlot ?? 0;
      const files = CATEGORY_MEDIA[cat];
      const mediaFile = files?.[slot];
      if (mediaFile) {
        slide.mediaFile = mediaFile;
        slide.imageSrc = mediaPathFromFile(mediaFile);
        slide.imageBases = [mediaBaseFromFile(mediaFile)];
        slide.imageFallback = "";
      } else {
        slide.mediaFile = null;
        slide.imageBases = categoryCoverPaths(cat, slot + 1);
        slide.imageSrc = categoryCoverUrl(cat, slot + 1);
        slide.imageFallback = "";
      }
    });

    const galleryCategories = [
      "bridal",
      "bridal-holders-natural",
      "valentine",
      "graduation",
      "luxury-boxes",
      "bridal-holders-artificial",
    ];
    GALLERY_IMAGES.forEach((g, i) => {
      const cat = galleryCategories[i];
      g.bases = categoryCoverPaths(cat, 1);
      g.imageSrc = categoryCoverUrl(cat, 1);
      g.fallback = "";
      g.category = cat;
    });
  }

  function hydrateImages(root = document) {
    root.querySelectorAll(".media-img[data-media-bases]").forEach((img) => {
      if (img.dataset.knownLocal === "1" && img.complete && img.naturalWidth > 0) {
        img.classList.add("is-loaded");
        img.closest(".product-card__media, .product-gallery__main, .product-gallery__thumb, .about-grid__image, .gallery-item")
          ?.classList.add("has-image");
        return;
      }
      const bases = img.dataset.mediaBases.split("|").filter(Boolean);
      const fallback = img.dataset.mediaFallback || "";
      resolveMediaUrl(bases, fallback, (url) => {
        img.src = url;
        img.classList.add("is-loaded");
        const wrap = img.closest(
          ".product-card__media, .product-gallery__main, .product-gallery__thumb, .about-grid__image, .gallery-item"
        );
        wrap?.classList.add("has-image");
      });
    });

    root.querySelectorAll("[data-media-bg]").forEach((el) => {
      if (el.classList.contains("is-loaded") && el.style.backgroundImage) return;
      const bases = el.dataset.mediaBases?.split("|").filter(Boolean) || [el.dataset.mediaBg].filter(Boolean);
      const fallback = el.dataset.mediaFallback || "";
      resolveMediaUrl(bases, fallback, (url) => {
        if (/\.svg$/i.test(url) && el.dataset.mediaBases && !fallback) return;
        el.style.backgroundImage = `url("${url}")`;
        el.classList.add("is-loaded");
      });
    });
  }

  function initLightbox() {
    if ($("#lightbox")) return;
    const lb = document.createElement("div");
    lb.id = "lightbox";
    lb.className = "lightbox";
    lb.setAttribute("hidden", "");
    lb.innerHTML = `
      <div class="lightbox__backdrop" data-close></div>
      <button type="button" class="lightbox__close" data-close aria-label="Close">&times;</button>
      <figure class="lightbox__figure">
        <img class="lightbox__img" id="lightboxImg" alt="">
      </figure>`;
    document.body.appendChild(lb);

    const close = () => {
      lb.setAttribute("hidden", "");
      document.body.style.overflow = "";
    };
    lb.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", close));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !lb.hasAttribute("hidden")) close();
    });

    document.addEventListener("click", (e) => {
      const item = e.target.closest(".gallery-item");
      if (!item) return;
      e.preventDefault();
      const img = item.querySelector("img");
      if (!img?.src) return;
      $("#lightboxImg").src = img.src;
      $("#lightboxImg").alt = img.alt || "";
      lb.removeAttribute("hidden");
      document.body.style.overflow = "hidden";
    });
  }

  /* ─── Product catalog (18+ items) ─── */
  const BASE_PRODUCTS = [
    {
      id: 1,
      category: "bridal",
      price: 750,
      badge: { en: "Bestseller", ar: "الأكثر مبيعاً" },
      image: "assets/images/products/product-1.svg",
      gallery: ["assets/images/products/product-1.svg", "assets/images/products/product-2.svg", "assets/images/products/product-3.svg"],
      colors: { en: ["Ivory", "Blush", "White"], ar: ["عاجي", "وردي فاتح", "أبيض"] },
      name_en: "Royal Bridal Cascade",
      name_ar: "باقة العروس الملكية",
      description_en: "Luxurious white roses and peonies with silk ribbon, designed for the aisle moment.",
      description_ar: "ورود بيضاء فاخرة مع زهور البيوني وشريطة حريرية، مصممة لحظة المشي على السجادة.",
    },
    {
      id: 2,
      category: "bridal",
      price: 1200,
      badge: { en: "Premium", ar: "فاخر" },
      image: "assets/images/products/product-2.svg",
      gallery: ["assets/images/products/product-2.svg", "assets/images/products/product-1.svg"],
      colors: { en: ["White", "Champagne"], ar: ["أبيض", "شامبانيا"] },
      name_en: "Eternal Vows Bouquet",
      name_ar: "باقة العهود الأبدية",
      description_en: "Grand bridal arrangement with garden roses, orchids, and golden accents.",
      description_ar: "تنسيق عروس فخم مع ورود الحديقة والأوركيد ولمسات ذهبية.",
    },
    {
      id: 3,
      category: "bridal",
      price: 1600,
      badge: { en: "Signature", ar: "توقيعنا" },
      image: "assets/images/products/product-3.svg",
      gallery: ["assets/images/products/product-3.svg"],
      colors: { en: ["Pearl White", "Soft Pink"], ar: ["أبيض لؤلؤي", "وردي ناعم"] },
      name_en: "Couture Bride Collection",
      name_ar: "مجموعة العروس الراقية",
      description_en: "Our most exclusive bridal masterpiece with premium imports and crystal details.",
      description_ar: "تحفة العروس الأكثر حصرية مع زهور مستوردة وتفاصيل كريستالية.",
    },
    {
      id: 4,
      category: "valentine",
      price: 250,
      badge: { en: "Popular", ar: "رائج" },
      image: "assets/images/products/product-4.svg",
      gallery: ["assets/images/products/product-4.svg"],
      colors: { en: ["Red", "Burgundy"], ar: ["أحمر", "عنابي"] },
      name_en: "Classic Red Romance",
      name_ar: "رومانسية الحب الأحمر",
      description_en: "Twelve premium red roses in elegant black wrap with a love note card.",
      description_ar: "اثنا عشر وردة حمراء فاخرة بتغليف أسيق وبطاقة حب.",
    },
    {
      id: 5,
      category: "valentine",
      price: 390,
      badge: null,
      image: "assets/images/products/product-5.svg",
      gallery: ["assets/images/products/product-5.svg"],
      colors: { en: ["Red", "Pink"], ar: ["أحمر", "وردي"] },
      name_en: "Heartfelt Valentine",
      name_ar: "عيد الحب من القلب",
      description_en: "Mixed red and pink roses with baby's breath in a heart-shaped presentation.",
      description_ar: "مزيج من الورود الحمراء والوردية مع زهور الجبسوبيلا بتنسيق على شكل قلب.",
    },
    {
      id: 6,
      category: "valentine",
      price: 550,
      badge: { en: "Limited", ar: "محدود" },
      image: "assets/images/products/product-6.svg",
      gallery: ["assets/images/products/product-6.svg"],
      colors: { en: ["Deep Red", "Gold"], ar: ["أحمر غامق", "ذهبي"] },
      name_en: "Luxury Love Statement",
      name_ar: "بيان الحب الفاخر",
      description_en: "Two dozen roses with gold ribbon, velvet box, and artisan chocolates.",
      description_ar: "أربعة وعشرون وردة مع شريطة ذهبية وصندوق مخملي وشوكولاتة حرفية.",
    },
    {
      id: 7,
      category: "masks",
      price: 180,
      badge: { en: "Trending", ar: "رائج" },
      image: "assets/images/products/product-7.svg",
      gallery: ["assets/images/products/product-7.svg"],
      colors: { en: ["Pastel Mix"], ar: ["مزيج باستيل"] },
      name_en: "Floral Face Mask — Petal",
      name_ar: "قناع الزهور — بتلات",
      description_en: "Handcrafted wearable floral mask with preserved blooms for events and photos.",
      description_ar: "قناع زهور يدوي الصنع مع بتلات محفوظة للمناسبات والتصوير.",
    },
    {
      id: 8,
      category: "masks",
      price: 320,
      badge: null,
      image: "assets/images/products/product-8.svg",
      gallery: ["assets/images/products/product-8.svg"],
      colors: { en: ["Rose Gold", "Blush"], ar: ["ذهبي وردي", "وردي"] },
      name_en: "Floral Face Mask — Royale",
      name_ar: "قناع الزهور — رويال",
      description_en: "Premium floral mask with orchids and crystals for gala evenings.",
      description_ar: "قناع زهور فاخر مع أوركيد وكريستال للأمسيات الراقية.",
    },
    {
      id: 9,
      category: "graduation",
      price: 140,
      badge: null,
      image: "assets/images/products/product-9.svg",
      gallery: ["assets/images/products/product-9.svg"],
      colors: { en: ["School Colors"], ar: ["ألوان المدرسة"] },
      name_en: "Graduation Cheer",
      name_ar: "فرحة التخرج",
      description_en: "Bright mixed bouquet perfect for celebrating academic achievement.",
      description_ar: "باقة مختلطة مشرقة مثالية للاحتفال بالإنجاز الأكاديمي.",
    },
    {
      id: 10,
      category: "graduation",
      price: 260,
      badge: { en: "New", ar: "جديد" },
      image: "assets/images/products/product-10.svg",
      gallery: ["assets/images/products/product-10.svg"],
      colors: { en: ["Gold", "White"], ar: ["ذهبي", "أبيض"] },
      name_en: "Scholar's Glory",
      name_ar: "مجد الخريج",
      description_en: "Elegant roses with graduation cap accent and congratulatory ribbon.",
      description_ar: "ورود أنيقة مع لمسة قبعة التخرج وشريطة تهنئة.",
    },
    {
      id: 11,
      category: "luxury-boxes",
      price: 120,
      badge: null,
      image: "assets/images/products/product-11.svg",
      gallery: ["assets/images/products/product-11.svg"],
      colors: { en: ["Pink", "White"], ar: ["وردي", "أبيض"] },
      name_en: "Petite Bloom Box",
      name_ar: "صندوق الزهور الصغير",
      description_en: "Compact luxury box with seasonal blooms — ideal for desk or bedside.",
      description_ar: "صندوق فاخر مدمج مع زهور موسمية — مثالي للمكتب أو السرير.",
    },
    {
      id: 12,
      category: "luxury-boxes",
      price: 350,
      badge: { en: "Gift Favorite", ar: "هدية مفضلة" },
      image: "assets/images/products/product-12.svg",
      gallery: ["assets/images/products/product-12.svg"],
      colors: { en: ["Assorted"], ar: ["متنوع"] },
      name_en: "Signature Flower Box",
      name_ar: "صندوق الزهور المميز",
      description_en: "Hat-box style arrangement with roses, hydrangeas, and satin finish.",
      description_ar: "تنسيق على طراز صندوق القبعة مع ورود وكريزات وتشطيب ساتان.",
    },
    {
      id: 13,
      category: "luxury-boxes",
      price: 650,
      badge: { en: "Luxury", ar: "فاخر" },
      image: "assets/images/products/product-13.svg",
      gallery: ["assets/images/products/product-13.svg"],
      colors: { en: ["Custom"], ar: ["حسب الطلب"] },
      name_en: "Grand Maison Box",
      name_ar: "صندوق القصر الكبير",
      description_en: "Oversized premium box with imported flowers and personalized monogram option.",
      description_ar: "صندوق فاخر كبير مع زهور مستوردة وخيار أحرف أولية مخصصة.",
    },
    {
      id: 14,
      category: "special",
      price: 420,
      badge: null,
      image: "assets/images/products/product-14.svg",
      gallery: ["assets/images/products/product-14.svg"],
      colors: { en: ["Mixed"], ar: ["مختلط"] },
      name_en: "Anniversary Bliss",
      name_ar: "سعادة الذكرى السنوية",
      description_en: "Romantic anniversary bouquet with lilies and roses in soft tones.",
      description_ar: "باقة ذكرى سنوية رومانسية مع زنبق وورود بدرجات ناعمة.",
    },
    {
      id: 15,
      category: "special",
      price: 580,
      badge: { en: "Exclusive", ar: "حصري" },
      image: "assets/images/products/product-15.svg",
      gallery: ["assets/images/products/product-15.svg"],
      colors: { en: ["White", "Green"], ar: ["أبيض", "أخضر"] },
      name_en: "Sympathy Serenity",
      name_ar: "طمأنينة التعزية",
      description_en: "Tasteful white and green arrangement expressing peace and respect.",
      description_ar: "تنسيق أبيض وأخضر راقٍ يعبر عن السلام والاحترام.",
    },
    {
      id: 16,
      category: "special",
      price: 720,
      badge: null,
      image: "assets/images/products/product-16.svg",
      gallery: ["assets/images/products/product-16.svg"],
      colors: { en: ["Vibrant"], ar: ["زاهي"] },
      name_en: "Birthday Celebration",
      name_ar: "احتفال عيد الميلاد",
      description_en: "Joyful colorful bouquet with balloon accent for milestone birthdays.",
      description_ar: "باقة ملونة مبهجة مع لمسة بالون لأعياد الميلاد المميزة.",
    },
    {
      id: 17,
      category: "special",
      price: 880,
      badge: { en: "VIP", ar: "كبار الشخصيات" },
      image: "assets/images/products/product-17.svg",
      gallery: ["assets/images/products/product-17.svg"],
      colors: { en: ["Gold", "Cream"], ar: ["ذهبي", "كريمي"] },
      name_en: "Corporate Grandeur",
      name_ar: "فخامة الشركات",
      description_en: "Executive floral arrangement for openings, awards, and boardrooms.",
      description_ar: "تنسيق زهور تنفيذي للافتتاحات والجوائز وقاعات الاجتماعات.",
    },
    {
      id: 18,
      category: "special",
      price: 990,
      badge: { en: "Bespoke", ar: "حسب الطلب" },
      image: "assets/images/products/product-18.svg",
      gallery: ["assets/images/products/product-18.svg"],
      colors: { en: ["Custom"], ar: ["مخصص"] },
      name_en: "Bespoke Occasion Design",
      name_ar: "تصميم المناسبات الخاص",
      description_en: "Fully customized floral concept crafted by our master florists.",
      description_ar: "مفهوم زهور مخصص بالكامل من صنع خبراء التنسيق لدينا.",
    },
    {
      id: 19,
      category: "bridal-holders-natural",
      price: 420,
      badge: { en: "Natural", ar: "طبيعي" },
      image: "assets/images/products/product-19.svg",
      gallery: ["assets/images/products/product-19.svg"],
      colors: { en: ["White", "Ivory", "Blush"], ar: ["أبيض", "عاجي", "وردي"] },
      name_en: "Classic Natural Bridal Holder",
      name_ar: "مسكة عروس ورد طبيعي — كلاسيك",
      description_en: "Elegant bridal bouquet holder with fresh natural roses and greenery.",
      description_ar: "مسكة عروس أنيقة بورود طبيعية طازجة وخضرة متناسقة.",
    },
    {
      id: 20,
      category: "bridal-holders-natural",
      price: 580,
      badge: { en: "Premium", ar: "فاخر" },
      image: "assets/images/products/product-20.svg",
      gallery: ["assets/images/products/product-20.svg"],
      colors: { en: ["White", "Champagne"], ar: ["أبيض", "شامبانيا"] },
      name_en: "Royal Natural Bridal Holder",
      name_ar: "مسكة عروس ورد طبيعي — ملكي",
      description_en: "Luxurious holder with premium natural blooms and silk ribbon details.",
      description_ar: "مسكة فاخرة بزهور طبيعية مميزة وتفاصيل شريطة حرير.",
    },
    {
      id: 21,
      category: "bridal-holders-natural",
      price: 750,
      badge: { en: "Signature", ar: "توقيعنا" },
      image: "assets/images/products/product-21.svg",
      gallery: ["assets/images/products/product-21.svg"],
      colors: { en: ["Pearl White"], ar: ["أبيض لؤلؤي"] },
      name_en: "Couture Natural Bridal Holder",
      name_ar: "مسكة عروس ورد طبيعي — راقي",
      description_en: "Our signature natural-flower holder for the bride who wants timeless beauty.",
      description_ar: "مسكة التوقيع بورد طبيعي للعروس التي تبحث عن جمال خالد.",
    },
    {
      id: 22,
      category: "bridal-holders-artificial",
      price: 280,
      badge: { en: "Artificial", ar: "صناعي" },
      image: "assets/images/products/product-22.svg",
      gallery: ["assets/images/products/product-22.svg"],
      colors: { en: ["White", "Pink"], ar: ["أبيض", "وردي"] },
      name_en: "Classic Artificial Bridal Holder",
      name_ar: "مسكة عروس ورد صناعي — كلاسيك",
      description_en: "Beautiful long-lasting bridal holder with premium artificial roses.",
      description_ar: "مسكة عروس جميلة بورود صناعية فاخرة تدوم طويلاً.",
    },
    {
      id: 23,
      category: "bridal-holders-artificial",
      price: 390,
      badge: { en: "Popular", ar: "رائج" },
      image: "assets/images/products/product-23.svg",
      gallery: ["assets/images/products/product-23.svg"],
      colors: { en: ["Ivory", "Blush", "Gold"], ar: ["عاجي", "وردي", "ذهبي"] },
      name_en: "Elegant Artificial Bridal Holder",
      name_ar: "مسكة عروس ورد صناعي — أنيق",
      description_en: "Refined artificial floral holder — perfect for multi-event celebrations.",
      description_ar: "مسكة زهور صناعية راقية — مثالية لعدة مناسبات.",
    },
    {
      id: 24,
      category: "bridal-holders-artificial",
      price: 520,
      badge: { en: "Luxury", ar: "فاخر" },
      image: "assets/images/products/product-24.svg",
      gallery: ["assets/images/products/product-24.svg"],
      colors: { en: ["Custom"], ar: ["حسب الطلب"] },
      name_en: "Grand Artificial Bridal Holder",
      name_ar: "مسكة عروس ورد صناعي — كبير",
      description_en: "Statement artificial holder with crystal accents and custom color matching.",
      description_ar: "مسكة صناعية مميزة بلمسات كريستال وتطابق ألوان حسب الطلب.",
    },
  ];

  try {
    const catalogSnap = loadCatalogFromStorage();
    PRODUCTS.push(...catalogSnap.products);
    Object.assign(CATEGORY_MEDIA, catalogSnap.categoryMedia);
    Object.assign(CATEGORY_PRODUCT_IDS, catalogSnap.categoryProductIds);
    Object.assign(CATEGORY_MEDIA, mergeStoredCategoryMedia(CATEGORY_MEDIA));
    ensureCatalogMedia();
  } catch (err) {
    console.warn("AMARLS: catalog load failed, using defaults.", err);
    localStorage.removeItem(CATALOG_STORAGE_KEY);
    const fallback = getBaseCatalogSnapshot();
    PRODUCTS.push(...fallback.products);
    Object.assign(CATEGORY_MEDIA, fallback.categoryMedia);
    Object.assign(CATEGORY_PRODUCT_IDS, fallback.categoryProductIds);
    ensureCatalogMedia();
  }

  /** شرائح الهيرو — الصور من مجلدات المنتجات (CATEGORY_MEDIA) */
  const HERO_SLIDES = [
    {
      category: "bridal",
      coverSlot: 0,
      eyebrow: { en: "Bridal Collection", ar: "مجموعة العروس" },
      title: { en: "Timeless Bridal Elegance", ar: "أناقة العروس الخالدة" },
      subtitle: {
        en: "Handcrafted bouquets for your most sacred walk.",
        ar: "باقات يدوية الصنع لأقدس خطوة في حياتك.",
      },
      cta: { en: "Shop Bridal", ar: "تسوق العروس" },
      link: "#/bouquets?cat=bridal",
    },
    {
      category: "valentine",
      coverSlot: 0,
      eyebrow: { en: "Valentine's", ar: "عيد الحب" },
      title: { en: "Love in Full Bloom", ar: "الحب في أبهى ازدهار" },
      subtitle: {
        en: "Express devotion with roses that speak louder than words.",
        ar: "عبّر عن حبك بورود تتحدث أبلغ من الكلمات.",
      },
      cta: { en: "Valentine Collection", ar: "مجموعة عيد الحب" },
      link: "#/bouquets?cat=valentine",
    },
    {
      category: "special",
      coverSlot: 0,
      eyebrow: { en: "Special Occasions", ar: "مناسبات خاصة" },
      title: { en: "Blooms for Every Celebration", ar: "زهور لكل احتفال" },
      subtitle: {
        en: "Signature designs from our special occasions collection.",
        ar: "تصاميم مميزة من مجموعة المناسبات الخاصة.",
      },
      cta: { en: "View Collection", ar: "شاهد المجموعة" },
      link: "#/bouquets?cat=special",
    },
    {
      category: "luxury-boxes",
      coverSlot: 0,
      eyebrow: { en: "Luxury Boxes", ar: "صناديق فاخرة" },
      title: { en: "Maison Flower Boxes", ar: "صناديق زهور القصر" },
      subtitle: {
        en: "Hat-box arrangements that redefine gifting.",
        ar: "تنسيقات صندوق القبعة التي تعيد تعريف الهدايا.",
      },
      cta: { en: "Explore Boxes", ar: "استكشف الصناديق" },
      link: "#/bouquets?cat=luxury-boxes",
    },
    {
      category: "bridal-holders-natural",
      coverSlot: 0,
      eyebrow: { en: "Bridal Holder", ar: "مسكة العروس" },
      title: { en: "Natural Flower Bridal Holders", ar: "مسكة عروس ورد طبيعي" },
      subtitle: {
        en: "Fresh blooms crafted for your walk down the aisle.",
        ar: "ورد طبيعي طازج لخطوة العروس.",
      },
      cta: { en: "Shop Holders", ar: "تسوق المسكة" },
      link: "#/bouquets?cat=bridal-holders-natural",
    },
    {
      category: "graduation",
      coverSlot: 0,
      eyebrow: { en: "Graduation", ar: "التخرج" },
      title: { en: "Celebrate Their Triumph", ar: "احتفل بانتصارهم" },
      subtitle: {
        en: "Bouquets crafted for scholars and dreamers.",
        ar: "باقات مصممة للخريجين والحالمين.",
      },
      cta: { en: "Graduation Gifts", ar: "هدايا التخرج" },
      link: "#/bouquets?cat=graduation",
    },
  ];

  const GALLERY_IMAGES = Array.from({ length: 6 }, (_, i) => ({
    src: `assets/images/gallery/gallery-${i + 1}.svg`,
    alt: `Gallery ${i + 1}`,
  }));

  enrichCatalog();

  /* ─── i18n dictionary ─── */
  const I18N = {
    skipLink: { en: "Skip to content", ar: "تخطي إلى المحتوى" },
    "nav.home": { en: "Home", ar: "الرئيسية" },
    "nav.bouquets": { en: "Bouquets", ar: "الباقات" },
    "nav.about": { en: "About Us", ar: "من نحن" },
    "nav.contact": { en: "Contact", ar: "اتصل بنا" },
    "nav.whatsapp": { en: "WhatsApp", ar: "واتساب" },
    "cat.bridal": { en: "Bridal Bouquets", ar: "باقات العروس" },
    "cat.valentine": { en: "Valentine", ar: "عيد الحب" },
    "cat.masks": { en: "Flower Masks", ar: "أقنعة الزهور" },
    "cat.graduation": { en: "Graduation", ar: "التخرج" },
    "cat.luxuryBoxes": { en: "Luxury Boxes", ar: "صناديق فاخرة" },
    "cat.special": { en: "Special Occasions", ar: "مناسبات خاصة" },
    "cat.bridalHolderNatural": {
      en: "Bridal Holder — Natural",
      ar: "مسكة عروس ورد طبيعي",
    },
    "cat.bridalHolderArtificial": {
      en: "Bridal Holder — Artificial",
      ar: "مسكة عروس ورد صناعي",
    },
    "cat.all": { en: "All", ar: "الكل" },
    "section.bridalHolders": { en: "Bridal Holders", ar: "مسكة العروس" },
    "section.bridalHoldersTitle": {
      en: "Bridal Bouquet Holders",
      ar: "مسكة عروس — اختاري نوع الورد",
    },
    "section.bridalHoldersSub": {
      en: "Natural fresh flowers or premium artificial — crafted for your walk.",
      ar: "ورد طبيعي طازج أو صناعي فاخر — صُممت لخطوة العروس.",
    },
    "video.eyebrow": { en: "Cinematic", ar: "سينمائي" },
    "video.title": { en: "The Art of Floral Luxury", ar: "فن الرفاهية الزهرية" },
    "video.sub": {
      en: "Watch our artisans craft breathtaking bouquets — every petal placed with passion.",
      ar: "شاهد حرفيينا وهم يصنعون باقات تخطف الأنفاس — كل بتلة بوضع شغف.",
    },
    "video.cta": { en: "Explore Bouquets", ar: "استكشف الباقات" },
    "video.mute": { en: "Unmute", ar: "تشغيل الصوت" },
    "video.unmute": { en: "Mute", ar: "كتم الصوت" },
    "hero.shop": { en: "Shop Now", ar: "تسوق الآن" },
    "hero.browse": { en: "View Collection", ar: "عرض المجموعة" },
    "section.featured": { en: "Featured", ar: "مميز" },
    "section.featuredTitle": { en: "Signature Bouquets", ar: "باقاتنا المميزة" },
    "section.featuredSub": {
      en: "Curated selections loved by our clients worldwide.",
      ar: "اختيارات منتقاة يحبها عملاؤنا حول العالم.",
    },
    "section.categories": { en: "Collections", ar: "المجموعات" },
    "section.categoriesTitle": { en: "Shop by Category", ar: "تسوق حسب الفئة" },
    "section.categoriesSub": {
      en: "Find the perfect arrangement for every chapter of life.",
      ar: "اعثر على التنسيق المثالي لكل فصل من حياتك.",
    },
    "section.why": { en: "Why AMARLS", ar: "لماذا أمارلس" },
    "section.whyTitle": { en: "The AMARLS Difference", ar: "تميز أمارلس" },
    "section.whySub": {
      en: "Where artistry meets impeccable service.",
      ar: "حيث يلتقي الفن بخدمة لا تشوبها شائبة.",
    },
    "why.1.title": { en: "Fresh Daily", ar: "طازج يومياً" },
    "why.1.desc": {
      en: "Premium stems sourced and arranged every morning.",
      ar: "سوقات فاخرة تُورد وتُنسّق كل صباح.",
    },
    "why.2.title": { en: "Same-Day Delivery", ar: "توصيل في نفس اليوم" },
    "why.2.desc": {
      en: "Express delivery across the city when you need it most.",
      ar: "توصيل سريع في المدينة عندما تحتاجه أكثر.",
    },
    "why.3.title": { en: "Master Florists", ar: "خبراء تنسيق" },
    "why.3.desc": {
      en: "Award-winning designers with 15+ years of expertise.",
      ar: "مصممون حائزون على جوائز بخبرة تزيد عن 15 عاماً.",
    },
    "why.4.title": { en: "Luxury Packaging", ar: "تغليف فاخر" },
    "why.4.desc": {
      en: "Every bouquet arrives in premium branded presentation.",
      ar: "كل باقة تصل بتغليف فاخر يحمل علامتنا.",
    },
    "section.reviews": { en: "Testimonials", ar: "آراء العملاء" },
    "section.reviewsTitle": { en: "Loved by Our Clients", ar: "محبوب من عملائنا" },
    "section.reviewsSub": {
      en: "Stories from celebrations we helped create.",
      ar: "قصص من احتفالات ساعدنا في صنعها.",
    },
    "review.1": {
      en: "The bridal bouquet exceeded every dream. Absolutely flawless.",
      ar: "باقة العروس فاقت كل حلم. لا تشوبها شائبة.",
    },
    "review.2": {
      en: "Same-day delivery saved our anniversary. Stunning roses!",
      ar: "التوصيل في نفس اليوم أنقذ ذكرانا. ورود مذهلة!",
    },
    "review.3": {
      en: "The luxury box was the perfect corporate gift. Impeccable.",
      ar: "الصندوق الفاخر كان الهدية المثالية للشركة. لا عيب فيه.",
    },
    "section.gallery": { en: "Instagram", ar: "إنستغرام" },
    "section.galleryTitle": { en: "Floral Moments", ar: "لحظات زهرية" },
    "section.gallerySub": {
      en: "Follow @amarls for daily inspiration.",
      ar: "تابع @amarls للإلهام اليومي.",
    },
    "home.sec.red": { en: "Red Rose Bouquets", ar: "باقات الورد الأحمر" },
    "home.sec.colored": { en: "Colored Flower Bouquets", ar: "باقات زهور ملونة" },
    "home.sec.luxury": { en: "Luxury Arrangements", ar: "تنسيقات فاخرة" },
    "home.sec.bridal": { en: "Bridal Bouquets", ar: "باقات العروس" },
    "home.sec.holders": { en: "Bridal Holders", ar: "مسكة العروس" },
    "home.viewAll": { en: "View all", ar: "عرض الكل" },
    "product.discount": { en: "OFF", ar: "خصم" },
    "search.title": { en: "Search", ar: "بحث" },
    "search.placeholder": {
      en: "Search bouquets, occasions...",
      ar: "ابحث عن باقة أو مناسبة...",
    },
    "search.empty": { en: "No results found", ar: "لا توجد نتائج" },
    "search.hint": { en: "Start typing to search", ar: "ابدأ الكتابة للبحث" },
    "promo.text": {
      en: "Free luxury wrapping + same-day delivery on today's orders",
      ar: "توصيل مجاني + تغليف فاخر على طلبات اليوم",
    },
    "promo.cta": { en: "Shop offers", ar: "تسوق العروض" },
    "occasion.title": { en: "Which occasion?", ar: "أي مناسبة؟" },
    "occasion.sub": {
      en: "Tap your moment — we'll show the perfect collection.",
      ar: "اختر مناسبتك — نعرض لك المجموعة المناسبة فوراً.",
    },
    "occ.wedding": { en: "Wedding", ar: "زفاف" },
    "occ.valentine": { en: "Love", ar: "حب" },
    "occ.graduation": { en: "Graduation", ar: "تخرج" },
    "occ.bridal": { en: "Bride", ar: "عروس" },
    "occ.holder": { en: "Bouquet holder", ar: "مسكة عروس" },
    "occ.luxury": { en: "Luxury gift", ar: "هدية فاخرة" },
    "trending.badge": { en: "HOT DEALS", ar: "عروض ساخنة" },
    "trending.title": { en: "Trending Now", ar: "الأكثر طلباً" },
    "nav.wishlist": { en: "Wishlist", ar: "المفضلة" },
    "wishlist.title": { en: "My Wishlist", ar: "قائمة المفضلة" },
    "wishlist.sub": {
      en: "Saved bouquets you love — order anytime.",
      ar: "الباقات التي أحببتها — اطلبها في أي وقت.",
    },
    "wishlist.empty": {
      en: "No favorites yet. Tap ♥ on any bouquet.",
      ar: "لا توجد مفضلات بعد. اضغط ♥ على أي باقة.",
    },
    "wishlist.added": { en: "Added to wishlist", ar: "أُضيفت للمفضلة" },
    "wishlist.removed": { en: "Removed from wishlist", ar: "أُزيلت من المفضلة" },
    "quickview.title": { en: "Quick view", ar: "معاينة سريعة" },
    "quickview.details": { en: "Full details", ar: "التفاصيل الكاملة" },
    "review.author1": { en: "Sarah M.", ar: "سارة م." },
    "review.author2": { en: "Noura A.", ar: "نورة أ." },
    "review.author3": { en: "Lama K.", ar: "لمى ك." },
    "insta.follow": { en: "Follow on Instagram", ar: "تابعنا على إنستغرام" },
    "promo.couponHint": { en: "Code: AMARLS15", ar: "كود: AMARLS15" },
    "cart.giftLabel": { en: "Gift card message", ar: "رسالة على البطاقة" },
    "cart.giftPlaceholder": { en: "Write a short message for the recipient…", ar: "اكتب رسالة قصيرة للمستلم…" },
    "cart.deliveryLabel": { en: "Preferred delivery time", ar: "وقت التوصيل المفضل" },
    "cart.delivery.any": { en: "Any time", ar: "أي وقت" },
    "cart.delivery.morning": { en: "Morning (9–12)", ar: "صباحاً (٩–١٢)" },
    "cart.delivery.afternoon": { en: "Afternoon (12–4)", ar: "ظهراً (١٢–٤)" },
    "cart.delivery.evening": { en: "Evening (4–9)", ar: "مساءً (٤–٩)" },
    "cart.delivery.scheduled": { en: "Specific date & time", ar: "موعد محدد" },
    "cart.couponPlaceholder": { en: "Coupon code", ar: "كود الخصم" },
    "cart.couponApply": { en: "Apply", ar: "تطبيق" },
    "cart.couponOk": { en: "Discount applied", ar: "تم تطبيق الخصم" },
    "cart.couponBad": { en: "Invalid code", ar: "كود غير صالح" },
    "cart.subtotal": { en: "Subtotal", ar: "المجموع الفرعي" },
    "cart.discount": { en: "Discount", ar: "الخصم" },
    "cart.bundleDisc": { en: "Bundle offer", ar: "خصم الباقة" },
    "assistant.title": { en: "Occasion assistant", ar: "مساعد المناسبة" },
    "assistant.step1": { en: "What is the occasion?", ar: "ما المناسبة؟" },
    "assistant.step2": { en: "Your budget?", ar: "ميزانيتك؟" },
    "assistant.step3": { en: "Preferred tone?", ar: "الألوان المفضلة؟" },
    "assistant.resultsTitle": { en: "We recommend", ar: "نوصي بـ" },
    "assistant.find": { en: "Show recommendations", ar: "عرض التوصيات" },
    "assistant.reset": { en: "Start over", ar: "إعادة البدء" },
    "packaging.title": { en: "Packaging: before & after", ar: "التغليف: قبل وبعد" },
    "packaging.before": { en: "Standard", ar: "عادي" },
    "packaging.after": { en: "AMARLS gift wrap", ar: "تغليف أمارلس" },
    "zones.title": { en: "Riyadh delivery zones", ar: "مناطق التوصيل في الرياض" },
    "zones.sub": { en: "Typical delivery windows — confirm on WhatsApp.", ar: "أوقات تقريبية — يُؤكد عبر واتساب." },
    "zones.col1": { en: "District", ar: "الحي" },
    "zones.col2": { en: "ETA", ar: "الوقت" },
    "custom.title": { en: "Custom bouquet estimate", ar: "تقدير باقة مخصصة" },
    "custom.sub": { en: "Pick options — price is indicative.", ar: "اختر الخيارات — السعر تقريبي." },
    "custom.flower": { en: "Flower type", ar: "نوع الورد" },
    "custom.color": { en: "Main color", ar: "اللون الرئيسي" },
    "custom.size": { en: "Size", ar: "الحجم" },
    "custom.roses": { en: "Roses", ar: "ورود" },
    "custom.lilies": { en: "Lilies", ar: "زنابق" },
    "custom.mixed": { en: "Mixed", ar: "مزيج" },
    "custom.small": { en: "S", ar: "صغير" },
    "custom.medium": { en: "M", ar: "متوسط" },
    "custom.large": { en: "L", ar: "كبير" },
    "bundle.title": { en: "Complete the look", ar: "أكمل الإطلالة" },
    "bundle.sub": { en: "Buy together & save", ar: "اشتروا معاً ووفروا" },
    "bundle.add": { en: "Add bundle to cart", ar: "أضف الباقة للسلة" },
    "stock.notify": { en: "Notify me when back in stock", ar: "أعلمني عند التوفر" },
    "vtest.1": { en: "Client story — Riyadh", ar: "قصة عميلة — الرياض" },
    "vtest.2": { en: "Wedding highlights", ar: "لمحات زفاف" },
    "vtest.3": { en: "Behind the bouquet", ar: "خلف الكواليس" },
    "vtest.placeholder": { en: "Add your YouTube embed URL in CONFIG.videoTestimonials", ar: "أضف رابط يوتيوب في الإعدادات" },
    "vtest.sectionTitle": { en: "Video stories", ar: "قصص فيديو" },
    "subscribe.title": { en: "Never miss an offer", ar: "لا تفوت عروضنا" },
    "subscribe.sub": { en: "Browser alerts + WhatsApp list.", ar: "تنبيهات المتصفح + قائمة واتساب." },
    "subscribe.push": { en: "Enable alerts", ar: "تفعيل التنبيهات" },
    "subscribe.wa": { en: "Join via WhatsApp", ar: "انضم عبر واتساب" },
    "subscribe.mail": { en: "Email offers", ar: "عروض بالبريد" },
    "admin.title": { en: "Owner dashboard", ar: "لوحة صاحب المتجر" },
    "admin.sub": {
      en: "Manage products and offers — no backend. Changes save in this browser.",
      ar: "إدارة المنتجات والعروض بدون سيرفر — التغييرات تُحفظ في متصفحك.",
    },
    "admin.tab.products": { en: "Products", ar: "المنتجات" },
    "admin.tab.offers": { en: "Offers & banner", ar: "العروض والبانر" },
    "admin.pin": { en: "PIN or secret token", ar: "رمز الدخول أو التوكن" },
    "admin.unlock": { en: "Enter", ar: "دخول" },
    "admin.logout": { en: "Log out", ar: "خروج" },
    "admin.add": { en: "Add product", ar: "إضافة منتج" },
    "admin.edit": { en: "Edit", ar: "تعديل" },
    "admin.delete": { en: "Delete", ar: "حذف" },
    "admin.deleteConfirm": {
      en: "Delete this product from the catalog?",
      ar: "حذف هذا المنتج من الكتالوج؟",
    },
    "admin.saved": { en: "Saved", ar: "تم الحفظ" },
    "admin.reset": { en: "Reset catalog to default", ar: "إعادة الكتالوج الافتراضي" },
    "admin.resetConfirm": {
      en: "Reset all products and images to factory defaults?",
      ar: "إعادة كل المنتجات والصور للوضع الافتراضي؟",
    },
    "admin.folder": { en: "Image folder", ar: "مجلد الصور" },
    "admin.imagePath": { en: "Image path in folder", ar: "مسار الصورة داخل المجلد" },
    "admin.upload": { en: "Upload image", ar: "رفع صورة" },
    "admin.price": { en: "Price (AED)", ar: "السعر (د.إ)" },
    "admin.nameAr": { en: "Name (Arabic)", ar: "الاسم (عربي)" },
    "admin.nameEn": { en: "Name (English)", ar: "الاسم (إنجليزي)" },
    "admin.export": { en: "Export backup", ar: "تصدير نسخة احتياطية" },
    "admin.import": { en: "Import backup", ar: "استيراد نسخة" },
    "admin.products": { en: "products", ar: "منتج" },
    "admin.wrongPin": { en: "Incorrect PIN", ar: "رمز غير صحيح" },
    "admin.pinHint": {
      en: "Use PIN or open your private owner link with ?token=",
      ar: "استخدم الرمز أو افتح رابط المالك الخاص بـ ?token=",
    },
    "admin.ownerLink": { en: "Your private login link", ar: "رابط الدخول الخاص بك" },
    "admin.promoEnabled": { en: "Show top promo bar", ar: "إظهار شريط العروض" },
    "admin.promoTextAr": { en: "Banner text (Arabic)", ar: "نص البانر (عربي)" },
    "admin.promoTextEn": { en: "Banner text (English)", ar: "نص البانر (إنجليزي)" },
    "admin.promoCtaAr": { en: "Button (Arabic)", ar: "زر البانر (عربي)" },
    "admin.promoLink": { en: "Banner link", ar: "رابط البانر" },
    "admin.promoCoupon": { en: "Coupon code", ar: "كود الخصم" },
    "admin.offerHelp": {
      en: "Check products to show in “Hot deals” and set old price for real discount %.",
      ar: "فعّل المنتجات لتظهر في «عروض ساخنة» وحدّد السعر قبل الخصم.",
    },
    "admin.compareAt": { en: "Price before discount", ar: "السعر قبل الخصم" },
    "admin.onOffer": { en: "Show in offers", ar: "عرض في العروض" },
    "nav.admin": { en: "Owner", ar: "لوحة المالك" },
    "service.quality.title": { en: "Quality Guarantee", ar: "ضمان الجودة" },
    "service.quality.desc": { en: "100% fresh flowers", ar: "أزهار طازجة 100%" },
    "service.packaging.title": { en: "Luxury Packaging", ar: "تغليف فاخر" },
    "service.packaging.desc": { en: "Free with every order", ar: "مجاني مع كل طلب" },
    "service.delivery.title": { en: "Fast Delivery", ar: "توصيل خلال ساعة" },
    "service.delivery.desc": { en: "In most areas", ar: "في أغلب المناطق" },
    "product.add": { en: "Add to Cart", ar: "أضف للسلة" },
    "product.view": { en: "View Details", ar: "عرض التفاصيل" },
    "product.colors": { en: "Available Colors", ar: "الألوان المتاحة" },
    "product.qty": { en: "Quantity", ar: "الكمية" },
    "product.orderWa": { en: "Order on WhatsApp", ar: "اطلب عبر واتساب" },
    "bouquets.title": { en: "Our Bouquets", ar: "باقاتنا" },
    "bouquets.sub": {
      en: "Explore our full collection of luxury floral arrangements.",
      ar: "استكشف مجموعتنا الكاملة من التنسيقات الزهرية الفاخرة.",
    },
    "about.title": { en: "About AMARLS", ar: "عن أمارلس" },
    "about.sub": {
      en: "A legacy of floral excellence since our founding.",
      ar: "إرث من التميز الزهري منذ تأسيسنا.",
    },
    "about.p1": {
      en: "AMARLS was born from a passion for transforming emotions into living art. Our atelier combines European floral traditions with contemporary luxury aesthetics.",
      ar: "وُلدت أمارلس من شغف بتحويل المشاعر إلى فن حي. يجمع أتيليهنا بين التقاليد الأوروبية للزهور وجماليات الرفاهية المعاصرة.",
    },
    "about.p2": {
      en: "From intimate gestures to grand celebrations, every stem is selected, every ribbon placed with intention.",
      ar: "من اللمسات الحميمة إلى الاحتفالات الكبرى، تُختار كل ساق ويُوضع كل شريط بقصد.",
    },
    "stat.bouquets": { en: "Bouquets Delivered", ar: "باقة تم توصيلها" },
    "stat.clients": { en: "Happy Clients", ar: "عميل سعيد" },
    "stat.years": { en: "Years of Craft", ar: "سنوات من الحرفة" },
    "contact.title": { en: "Get in Touch", ar: "تواصل معنا" },
    "contact.sub": {
      en: "We would love to hear about your occasion.",
      ar: "يسعدنا سماع تفاصيل مناسبتك.",
    },
    "contact.name": { en: "Full Name", ar: "الاسم الكامل" },
    "contact.phone": { en: "Phone Number", ar: "رقم الهاتف" },
    "contact.bouquet": { en: "Preferred Bouquet", ar: "الباقة المفضلة" },
    "contact.message": { en: "Notes / Message", ar: "ملاحظات / رسالة" },
    "contact.send": { en: "Send via WhatsApp", ar: "إرسال عبر واتساب" },
    "contact.info": { en: "Visit Us", ar: "زورونا" },
    "contact.map": { en: "Google Maps — AMARLS Flagship Store", ar: "خرائط جوجل — متجر أمارلس الرئيسي" },
    "cart.title": { en: "Your Cart", ar: "سلتك" },
    "cart.total": { en: "Total", ar: "المجموع" },
    "cart.checkout": { en: "Checkout via WhatsApp", ar: "الدفع عبر واتساب" },
    "cart.empty": { en: "Your cart is empty", ar: "سلتك فارغة" },
    "footer.tagline": {
      en: "Crafting unforgettable floral moments since day one.",
      ar: "نصنع لحظات زهرية لا تُنسى منذ اليوم الأول.",
    },
    "footer.quickLinks": { en: "Quick Links", ar: "روابط سريعة" },
    "footer.categories": { en: "Categories", ar: "الفئات" },
    "footer.contact": { en: "Contact", ar: "تواصل" },
    "footer.phone": { en: CONFIG.phone, ar: CONFIG.phone },
    "footer.email": { en: CONFIG.email, ar: CONFIG.email },
    "footer.hours": { en: "Daily 9:00 — 22:00", ar: "يومياً 9:00 — 22:00" },
    "footer.rights": { en: "All rights reserved.", ar: "جميع الحقوق محفوظة." },
    "toast.added": { en: "Added to cart", ar: "تمت الإضافة للسلة" },
    "toast.empty": { en: "Cart is empty", ar: "السلة فارغة" },
    "toast.form": { en: "Please fill name and phone", ar: "يرجى تعبئة الاسم والهاتف" },
    "breadcrumb.home": { en: "Home", ar: "الرئيسية" },
  };

  /* ─── State ─── */
  let lang = localStorage.getItem("amarls-lang") || "ar";
  let theme = localStorage.getItem("amarls-theme") || "light";
  let cart = JSON.parse(localStorage.getItem("amarls-cart") || "[]");
  let wishlist = JSON.parse(localStorage.getItem("amarls-wishlist") || "[]").map(Number);

  let heroIndex = 0;
  let heroTimer = null;
  let heroCtrl = null;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  function t(key) {
    const entry = I18N[key];
    if (!entry) return key;
    return entry[lang] || entry.en || key;
  }

  function productName(p) {
    return lang === "ar" ? p.name_ar : p.name_en;
  }

  function productDesc(p) {
    return lang === "ar" ? p.description_ar : p.description_en;
  }

  function productHasOffer(p) {
    return Boolean(p?.onOffer || (p?.compareAt && Number(p.compareAt) > Number(p.price)));
  }

  function productBadge(p) {
    if (productHasOffer(p)) {
      const pct = productDiscountPercent(p);
      if (pct > 0) return `${pct}% ${t("product.discount")}`;
    }
    const b = p.badge;
    if (!b) return null;
    return lang === "ar" ? b.ar : b.en;
  }

  function productDiscountPercent(p) {
    if (p.compareAt && p.compareAt > p.price) {
      return Math.round((1 - p.price / p.compareAt) * 100);
    }
    if (p.onOffer && p.discountPct) return Number(p.discountPct);
    if (p.onOffer) return 15;
    return 0;
  }

  function productComparePrice(p) {
    if (p.compareAt && p.compareAt > p.price) return Number(p.compareAt);
    return 0;
  }

  function formatPrice(n) {
    return new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-SA").format(n);
  }

  function whatsappUrl(message) {
    const text = encodeURIComponent(message);
    return `https://wa.me/${CONFIG.whatsapp}?text=${text}`;
  }

  function saveCart() {
    localStorage.setItem("amarls-cart", JSON.stringify(cart));
  }

  function saveWishlist() {
    wishlist = [...new Set(wishlist.map(Number).filter(Boolean))];
    localStorage.setItem("amarls-wishlist", JSON.stringify(wishlist));
    updateWishlistUI();
  }

  function isWishlisted(id) {
    return wishlist.includes(Number(id));
  }

  function toggleWishlist(id) {
    const pid = Number(id);
    const idx = wishlist.indexOf(pid);
    if (idx >= 0) {
      wishlist.splice(idx, 1);
      showToast(t("wishlist.removed"));
    } else {
      wishlist.push(pid);
      showToast(t("wishlist.added"));
    }
    saveWishlist();
    syncWishlistButtons();
  }

  function updateWishlistUI() {
    const countEl = $("#wishlistCount");
    if (!countEl) return;
    const n = wishlist.length;
    countEl.textContent = String(n);
    countEl.classList.toggle("has-items", n > 0);
  }

  function syncWishlistButtons(root = document) {
    root.querySelectorAll("[data-wishlist]").forEach((btn) => {
      const id = Number(btn.dataset.wishlist);
      btn.classList.toggle("is-active", isWishlisted(id));
      btn.setAttribute("aria-pressed", isWishlisted(id) ? "true" : "false");
    });
  }

  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 3000);
  }

  /* ─── Language & Theme ─── */
  function applyLanguage(skipRender = false) {
    document.documentElement.lang = lang === "ar" ? "ar" : "en";
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (I18N[key]) el.textContent = t(key);
    });
    $$(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.lang === lang ? "true" : "false");
    });
    const searchInput = $("#searchInput");
    if (searchInput) searchInput.placeholder = t("search.placeholder");
    localStorage.setItem("amarls-lang", lang);
    if (!skipRender) renderRoute();
    updateCartUI();
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("amarls-theme", theme);
  }

  function setLang(newLang) {
    if (newLang === lang) return;
    lang = newLang;
    applyLanguage();
  }

  function toggleTheme() {
    theme = theme === "light" ? "dark" : "light";
    applyTheme();
  }

  /* ─── Cart ─── */
  function getCartTotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function addToCart(productId, qty = 1, color = null, silentToast = false) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    const existing = cart.find((i) => i.id === productId && i.selectedColor === color);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        id: product.id,
        name_en: product.name_en,
        name_ar: product.name_ar,
        price: product.price,
        image: product.image,
        qty,
        selectedColor: color,
      });
    }
    saveCart();
    updateCartUI();
    if (!silentToast) showToast(`${t("toast.added")}: ${productName(product)}`);
  }

  function updateCartQty(id, color, delta) {
    const item = cart.find((i) => i.id === id && i.selectedColor === color);
    if (!item) return;
    item.qty += delta;
    if (item.qty < 1) {
      cart = cart.filter((i) => !(i.id === id && i.selectedColor === color));
    }
    saveCart();
    updateCartUI();
  }

  function removeFromCart(id, color) {
    cart = cart.filter((i) => !(i.id === id && i.selectedColor === color));
    saveCart();
    updateCartUI();
  }

  function updateCartUI() {
    const countEl = $("#cartCount");
    const list = $("#cartItems");
    const totalEl = $("#cartTotal");
    if (!countEl || !list || !totalEl) return;

    const count = cart.reduce((s, i) => s + i.qty, 0);
    countEl.textContent = count;
    totalEl.textContent = `${formatPrice(getCartTotal())} ${CONFIG.currency[lang]}`;

    if (cart.length === 0) {
      list.innerHTML = `<li class="cart-empty">${t("cart.empty")}</li>`;
      updateWhatsAppLinks();
      return;
    }

    list.innerHTML = cart
      .map((item) => {
        const name = lang === "ar" ? item.name_ar : item.name_en;
        const colorLine = item.selectedColor ? ` · ${item.selectedColor}` : "";
        return `
        <li class="cart-item">
          <span class="cart-item__name">${name}${colorLine}</span>
          <span class="cart-item__price">${formatPrice(item.price * item.qty)} ${CONFIG.currency[lang]}</span>
          <span class="cart-item__meta">${formatPrice(item.price)} × ${item.qty}</span>
          <div class="cart-item__qty">
            <button type="button" data-action="dec" data-id="${item.id}" data-color="${item.selectedColor || ""}">−</button>
            <span>${item.qty}</span>
            <button type="button" data-action="inc" data-id="${item.id}" data-color="${item.selectedColor || ""}">+</button>
            <button type="button" class="cart-item__remove" data-action="remove" data-id="${item.id}" data-color="${item.selectedColor || ""}" aria-label="Remove">×</button>
          </div>
        </li>`;
      })
      .join("");

    list.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        const color = btn.dataset.color || null;
        const action = btn.dataset.action;
        if (action === "inc") updateCartQty(id, color, 1);
        else if (action === "dec") updateCartQty(id, color, -1);
        else if (action === "remove") removeFromCart(id, color);
      });
    });
    updateWhatsAppLinks();
  }

  function buildOrderMessage(extra = {}) {
    const lines = [
      `🌸 *${CONFIG.brand[lang]} — ${lang === "ar" ? "طلب جديد" : "New Order"}*`,
      "",
      `${lang === "ar" ? "الاسم" : "Name"}: ${extra.name || "—"}`,
      `${lang === "ar" ? "الهاتف" : "Phone"}: ${extra.phone || "—"}`,
      "",
      `*${lang === "ar" ? "المنتجات" : "Products"}:*`,
    ];

    if (cart.length) {
      cart.forEach((item) => {
        const name = lang === "ar" ? item.name_ar : item.name_en;
        const color = item.selectedColor ? ` (${item.selectedColor})` : "";
        lines.push(`• ${name}${color} × ${item.qty} — ${formatPrice(item.price * item.qty)} ${CONFIG.currency[lang]}`);
      });
      lines.push("", `*${lang === "ar" ? "الإجمالي" : "Total"}:* ${formatPrice(getCartTotal())} ${CONFIG.currency[lang]}`);
    } else if (extra.products) {
      lines.push(extra.products);
    }

    if (extra.notes) {
      lines.push("", `${lang === "ar" ? "ملاحظات" : "Notes"}:`, extra.notes);
    }

    return lines.join("\n");
  }
  function openCart() {
    $("#cartDrawer")?.classList.add("open");
    $("#cartDrawer")?.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    $("#cartDrawer")?.classList.remove("open");
    $("#cartDrawer")?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* ─── Product card HTML ─── */
  function productCardHTML(product, index = 0) {
    const badge = productBadge(product);
    const badgeHtml = badge ? `<span class="product-badge">${badge}</span>` : "";
    const compareAt = productComparePrice(product);
    const desc = productDesc(product);
    const shortDesc = desc.length > 48 ? `${desc.slice(0, 48)}…` : desc;
    const wishActive = isWishlisted(product.id);
    return `
      <article class="product-card" data-id="${product.id}" style="transition-delay:${index * 0.05}s">
        <div class="product-card__media-wrap">
          <div class="product-card__actions">
            <button type="button" class="card-action-btn${wishActive ? " is-active" : ""}" data-wishlist="${product.id}" aria-pressed="${wishActive ? "true" : "false"}" aria-label="${t("nav.wishlist")}">♥</button>
            <button type="button" class="card-action-btn" data-quickview="${product.id}" aria-label="${t("quickview.title")}">👁</button>
          </div>
          <a href="#/product/${product.id}" class="product-card__media" data-route="product">
          ${badgeHtml}
          ${mediaImgTag({
            bases: product.imageBases,
            fallback: product.imageFallback,
            alt: productName(product),
            className: "media-img product-card__img",
            sizes: "(max-width: 768px) 30vw, 140px",
            src: product.imageSrc,
          }).replace('width="400" height="500"', 'width="200" height="200"')}
          </a>
        </div>
        <div class="product-card__body">
          <h3><a href="#/product/${product.id}" data-route="product">${productName(product)}</a></h3>
          <p>${shortDesc}</p>
          <div class="product-card__footer">
            <div class="product-card__prices">
              <span class="product-price">${formatPrice(product.price)} <small>${CONFIG.currency[lang]}</small></span>
              ${compareAt > product.price ? `<span class="product-price--old">${formatPrice(compareAt)} ${CONFIG.currency[lang]}</span>` : ""}
            </div>
            <button type="button" class="add-btn" data-add="${product.id}" aria-label="${t("product.add")}">+</button>
          </div>
        </div>
      </article>`;
  }

  function sectionBarHTML(title, icon = "🌹") {
    return `
      <header class="section-bar">
        <span class="section-bar__icon" aria-hidden="true">${icon}</span>
        <h2 class="section-bar__title">${title}</h2>
      </header>`;
  }

  function getCategoryProducts(category, limit = 6) {
    const items = productsInCategory(category).filter(
      (p) => p.mediaFile || p.imageData || p.imageFallback
    );
    if (items.length) return items.slice(0, limit);
    return PRODUCTS.filter((p) => p.mediaFile || p.imageData || p.imageFallback).slice(0, limit);
  }

  function linksSliderWrap(trackClass, innerHtml, { modifier = "", autoplay = false, trackId = "" } = {}) {
    const idAttr = trackId ? ` id="${trackId}"` : "";
    const autoplayAttr = autoplay ? ' data-links-autoplay="true"' : "";
    const prevLabel = lang === "ar" ? "السابق" : "Previous";
    const nextLabel = lang === "ar" ? "التالي" : "Next";
    return `
      <div class="links-slider ${modifier}" data-links-slider${autoplayAttr}>
        <button type="button" class="links-slider__arrow links-slider__arrow--prev" aria-label="${prevLabel}">‹</button>
        <div class="links-slider__viewport">
          <div class="links-slider__track ${trackClass}"${idAttr}>${innerHtml}</div>
        </div>
        <button type="button" class="links-slider__arrow links-slider__arrow--next" aria-label="${nextLabel}">›</button>
      </div>`;
  }

  function categoryChipsSliderHTML() {
    const chips = [
      { cat: "all", icon: "✨", key: "cat.all" },
      { cat: "valentine", icon: "🌹", key: "home.sec.red" },
      { cat: "special", icon: "🌸", key: "home.sec.colored" },
      { cat: "luxury-boxes", icon: "💐", key: "home.sec.luxury" },
      { cat: "bridal", icon: "👰", key: "home.sec.bridal" },
      { cat: "bridal-holders-natural", icon: "💍", key: "home.sec.holders" },
      { cat: "graduation", icon: "🎓", key: "cat.graduation" },
    ];
    const html = chips
      .map((c) => {
        const href = c.cat === "all" ? "#/bouquets" : `#/bouquets?cat=${c.cat}`;
        return `<a href="${href}" class="category-chip" data-route="bouquets">${c.icon} ${t(c.key)}</a>`;
      })
      .join("");
    return `
      <section class="home-chips-section">
        <div class="container">
          ${linksSliderWrap("category-chips", html, { autoplay: true })}
        </div>
      </section>`;
  }

  const linksSliderRegistry = new Map();

  function destroyLinksSliders() {
    linksSliderRegistry.forEach((ctrl, slider) => {
      ctrl.destroy();
      delete slider.dataset.ready;
    });
    linksSliderRegistry.clear();
  }

  function linksSliderScrollProgress(scrollEl) {
    const max = scrollEl.scrollWidth - scrollEl.clientWidth;
    if (max <= 0) return 1;
    return Math.min(1, Math.abs(scrollEl.scrollLeft) / max);
  }

  function initLinksSliders(root = document) {
    root.querySelectorAll("[data-links-slider]").forEach((slider) => {
      if (slider.dataset.ready) return;
      slider.dataset.ready = "1";

      const viewport = slider.querySelector(".links-slider__viewport");
      const track = slider.querySelector(".links-slider__track");
      if (!viewport || !track) return;

      const scrollEl = viewport;
      const prev = slider.querySelector(".links-slider__arrow--prev");
      const next = slider.querySelector(".links-slider__arrow--next");
      const rtl = () => document.documentElement.dir === "rtl";
      let autoTimer = null;

      const scrollByStep = (dir) => {
        const amount = Math.max(scrollEl.clientWidth * 0.75, 150) * dir;
        scrollEl.scrollBy({ left: amount, behavior: "smooth" });
      };

      prev?.addEventListener("click", () => scrollByStep(rtl() ? 1 : -1));
      next?.addEventListener("click", () => scrollByStep(rtl() ? -1 : 1));

      const startAutoplay = () => {
        if (!slider.hasAttribute("data-links-autoplay") || prefersReducedMotion()) return;
        stopAutoplay();
        autoTimer = setInterval(() => {
          if (linksSliderScrollProgress(scrollEl) >= 0.98) {
            scrollEl.scrollTo({ left: 0, behavior: "smooth" });
          } else {
            scrollByStep(rtl() ? -1 : 1);
          }
        }, 3500);
      };

      const stopAutoplay = () => {
        clearInterval(autoTimer);
        autoTimer = null;
      };

      slider.addEventListener("mouseenter", stopAutoplay);
      slider.addEventListener("mouseleave", startAutoplay);
      slider.addEventListener("touchstart", stopAutoplay, { passive: true });
      slider.addEventListener("touchend", () => {
        if (slider.hasAttribute("data-links-autoplay")) {
          setTimeout(startAutoplay, 1200);
        }
      }, { passive: true });

      startAutoplay();

      linksSliderRegistry.set(slider, {
        destroy() {
          stopAutoplay();
        },
      });
    });
  }

  function searchProducts(query) {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return PRODUCTS.filter((p) => {
      const haystack = [
        productName(p),
        productDesc(p),
        p.name_ar,
        p.name_en,
        p.category,
        CATEGORY_LABELS[p.category]?.ar,
        CATEGORY_LABELS[p.category]?.en,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    }).slice(0, 14);
  }

  function renderSearchResults(query) {
    const list = $("#searchResults");
    if (!list) return;

    const q = query.trim();
    if (!q) {
      list.innerHTML = `<li class="search-modal__empty">${t("search.hint")}</li>`;
      return;
    }

    const results = searchProducts(q);
    if (!results.length) {
      list.innerHTML = `<li class="search-modal__empty">${t("search.empty")}</li>`;
      return;
    }

    list.innerHTML = results
      .map((p) => {
        const thumb = mediaImgTag({
          bases: p.imageBases,
          fallback: p.imageFallback,
          alt: "",
          className: "media-img",
          src: p.imageSrc,
        }).replace('width="400" height="500"', 'width="64" height="64"');
        return `
        <li class="search-modal__item">
          <a href="#/product/${p.id}" data-route="product">
            ${thumb}
            <div class="search-modal__item-info">
              <strong>${productName(p)}</strong>
              <span>${productDesc(p).slice(0, 56)}…</span>
            </div>
            <span class="search-modal__item-price">${formatPrice(p.price)} ${CONFIG.currency[lang]}</span>
          </a>
        </li>`;
      })
      .join("");
  }

  function openSearch() {
    const modal = $("#searchModal");
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("search-open");
    const input = $("#searchInput");
    if (input) {
      input.value = "";
      input.placeholder = t("search.placeholder");
      setTimeout(() => input.focus(), 80);
    }
    renderSearchResults("");
  }

  function closeSearch() {
    const modal = $("#searchModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("search-open");
  }

  function openQuickView(id) {
    const product = PRODUCTS.find((p) => p.id === Number(id));
    const modal = $("#quickviewModal");
    const content = $("#quickviewContent");
    if (!product || !modal || !content) return;

    const img = mediaImgTag({
      bases: product.imageBases,
      fallback: product.imageFallback,
      alt: productName(product),
      className: "",
      loading: "eager",
      src: product.imageSrc,
    }).replace('width="400" height="500"', 'width="600" height="600"');

    content.innerHTML = `
      <div class="quickview-modal__media">${img}</div>
      <div class="quickview-modal__body">
        <h2 id="quickviewTitle">${productName(product)}</h2>
        <p class="quickview-modal__desc">${productDesc(product)}</p>
        <p class="quickview-modal__price">${formatPrice(product.price)} ${CONFIG.currency[lang]}</p>
        <div class="quickview-modal__actions">
          <button type="button" class="btn btn--primary" data-add="${product.id}">${t("product.add")}</button>
          <a href="#/product/${product.id}" class="btn btn--outline" data-route="product">${t("quickview.details")}</a>
        </div>
      </div>`;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("quickview-open");
    hydrateImages(content);
    content.querySelector("[data-add]")?.addEventListener("click", () => {
      addToCart(product.id);
    });
    content.querySelector("[data-route]")?.addEventListener("click", closeQuickView);
  }

  function closeQuickView() {
    const modal = $("#quickviewModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("quickview-open");
  }

  let quickViewBound = false;
  function initQuickView() {
    if (quickViewBound) return;
    quickViewBound = true;
    $("#quickviewClose")?.addEventListener("click", closeQuickView);
    $$("[data-close-quickview]").forEach((el) => el.addEventListener("click", closeQuickView));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && $("#quickviewModal")?.classList.contains("open")) closeQuickView();
    });
  }

  function initPromoBar() {
    applyStoreSettings();
    const bar = $("#promoBar");
    if (!bar || !CONFIG.promo?.enabled) return;
    const dismissedAt = Number(localStorage.getItem("amarls-promo-dismiss") || 0);
    const hideMs = (CONFIG.promo.dismissDays || 1) * 86400000;
    if (dismissedAt && Date.now() - dismissedAt < hideMs) return;

    bar.classList.add("is-visible");
    document.body.classList.add("promo-visible");

    $("#promoClose")?.addEventListener("click", () => {
      bar.classList.remove("is-visible");
      document.body.classList.remove("promo-visible");
      localStorage.setItem("amarls-promo-dismiss", String(Date.now()));
    });

  }

  let searchBound = false;
  function initSearch() {
    if (searchBound) return;
    searchBound = true;

    $("#searchBtn")?.addEventListener("click", openSearch);
    $("#searchClose")?.addEventListener("click", closeSearch);
    $$("[data-close-search]").forEach((el) => el.addEventListener("click", closeSearch));

    $("#searchInput")?.addEventListener("input", (e) => {
      renderSearchResults(e.target.value);
    });

    $("#searchInput")?.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSearch();
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        openSearch();
      }
    });

    $("#searchResults")?.addEventListener("click", (e) => {
      if (e.target.closest("[data-route]")) closeSearch();
    });
  }

  function updateSocialLinks() {
    const social = CONFIG.social || {};
    $$("[data-social]").forEach((el) => {
      const url = social[el.dataset.social];
      if (url) {
        el.href = url;
        el.removeAttribute("hidden");
      } else {
        el.setAttribute("hidden", "");
      }
    });
  }

  function catalogSectionHTML({ title, icon, category, limit = 6 }) {
    const items = getCategoryProducts(category, limit);
    if (!items.length) return "";
    return `
      <section class="catalog-section">
        <div class="container">
          ${sectionBarHTML(title, icon)}
          <div class="products-grid products-grid--store">
            ${items.map((p, i) => productCardHTML(p, i)).join("")}
          </div>
          <a href="#/bouquets?cat=${category}" class="section-bar__link" data-route="bouquets">${t("home.viewAll")} →</a>
        </div>
      </section>`;
  }

  function destroyCarousels() {
    carouselRegistry.forEach((ctrl) => ctrl.destroy());
    carouselRegistry.clear();
  }

  function wrapCarouselGrid(grid, sliderClass) {
    if (!grid || grid.closest(`.${sliderClass}`)) {
      return grid?.closest(`.${sliderClass}`);
    }

    const wrapper = document.createElement("div");
    wrapper.className = sliderClass;
    wrapper.innerHTML = `
      <button type="button" class="${sliderClass}__arrow ${sliderClass}__arrow--prev" aria-label="Previous">‹</button>
      <div class="${sliderClass}__viewport"></div>
      <button type="button" class="${sliderClass}__arrow ${sliderClass}__arrow--next" aria-label="Next">›</button>
      <div class="${sliderClass}__dots" role="tablist"></div>`;

    const viewport = wrapper.querySelector(`.${sliderClass}__viewport`);
    grid.parentNode.insertBefore(wrapper, grid);
    viewport.appendChild(grid);
    return wrapper;
  }

  function initCarousel(slider, trackSelector) {
    const viewport = slider.querySelector('[class$="__viewport"]');
    const track = slider.querySelector(trackSelector);
    if (!viewport || !track) return;

    const prefix = slider.className.split(" ")[0];
    const prev = slider.querySelector(`.${prefix}__arrow--prev`);
    const next = slider.querySelector(`.${prefix}__arrow--next`);
    const dotsEl = slider.querySelector(`.${prefix}__dots`);
    const dotClass = `${prefix}__dot`;
    let autoTimer = null;
    let currentIdx = 0;
    let paused = false;

    const scrollSign = () => (document.documentElement.dir === "rtl" ? -1 : 1);

    const getItems = () =>
      [...track.children].filter(
        (el) => el.classList.contains("product-card") || el.classList.contains("category-card")
      );

    const stepSize = () => {
      const item = getItems()[0];
      if (!item) return viewport.clientWidth * 0.82;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 14;
      return item.getBoundingClientRect().width + gap;
    };

    const scrollToIndex = (index, smooth = true) => {
      const items = getItems();
      if (!items.length) return;
      currentIdx = (index + items.length) % items.length;
      items[currentIdx]?.scrollIntoView({
        behavior: smooth ? "smooth" : "auto",
        inline: "start",
        block: "nearest",
      });
    };

    const getActiveIndex = () => {
      const items = getItems();
      if (!items.length) return 0;
      const scrollPos = Math.abs(viewport.scrollLeft);
      let activeIdx = 0;
      let minDist = Infinity;
      items.forEach((item, i) => {
        const dist = Math.abs(item.offsetLeft - track.offsetLeft - scrollPos);
        if (dist < minDist) {
          minDist = dist;
          activeIdx = i;
        }
      });
      return activeIdx;
    };

    const updateUI = () => {
      const items = getItems();
      const useSlider = items.length > 1;

      slider.classList.toggle(`${prefix}--active`, useSlider);
      slider.classList.toggle(`${prefix}--autoplay`, useSlider && items.length > 1);

      if (!useSlider || !dotsEl) {
        if (dotsEl) dotsEl.innerHTML = "";
        stopAutoplay();
        return;
      }

      currentIdx = getActiveIndex();
      const maxDots = Math.min(items.length, 12);

      dotsEl.innerHTML = items
        .slice(0, maxDots)
        .map(
          (_, i) =>
            `<button type="button" class="${dotClass}${i === currentIdx ? " active" : ""}" data-idx="${i}" aria-label="Slide ${i + 1}"></button>`
        )
        .join("");

      dotsEl.querySelectorAll(`.${dotClass}`).forEach((dot) => {
        dot.addEventListener("click", () => {
          scrollToIndex(Number(dot.dataset.idx));
          restartAutoplay();
        });
      });

      if (!paused) startAutoplay();
    };

    const stopAutoplay = () => {
      clearInterval(autoTimer);
      autoTimer = null;
    };

    const startAutoplay = () => {
      stopAutoplay();
      if (prefersReducedMotion() || !slider.classList.contains(`${prefix}--autoplay`) || paused) return;
      autoTimer = setInterval(() => {
        const items = getItems();
        if (items.length < 2) return;
        const nextIdx = (getActiveIndex() + 1) % items.length;
        scrollToIndex(nextIdx);
      }, CONFIG.sliderAutoplayMs);
    };

    const restartAutoplay = () => {
      stopAutoplay();
      startAutoplay();
    };

    prev?.addEventListener("click", () => {
      const items = getItems();
      if (!items.length) return;
      scrollToIndex(getActiveIndex() - 1);
      restartAutoplay();
    });

    next?.addEventListener("click", () => {
      const items = getItems();
      if (!items.length) return;
      scrollToIndex(getActiveIndex() + 1);
      restartAutoplay();
    });

    slider.addEventListener("mouseenter", () => {
      paused = true;
      stopAutoplay();
    });
    slider.addEventListener("mouseleave", () => {
      paused = false;
      startAutoplay();
    });
    slider.addEventListener("focusin", () => {
      paused = true;
      stopAutoplay();
    });
    slider.addEventListener("focusout", () => {
      paused = false;
      startAutoplay();
    });

    viewport.addEventListener("scroll", () => requestAnimationFrame(updateUI), { passive: true });
    window.addEventListener("resize", updateUI);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            paused = false;
            startAutoplay();
          } else {
            paused = true;
            stopAutoplay();
          }
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(slider);

    carouselRegistry.set(slider, {
      destroy() {
        stopAutoplay();
        observer.disconnect();
        window.removeEventListener("resize", updateUI);
      },
    });

    updateUI();
  }

  function initCarousels(root = document) {
    root.querySelectorAll(".products-grid").forEach((grid) => {
      const slider = wrapCarouselGrid(grid, "products-slider");
      if (slider && !slider.dataset.ready) {
        slider.dataset.ready = "1";
        initCarousel(slider, ".products-grid");
      }
    });

    root.querySelectorAll(".categories-grid").forEach((grid) => {
      const slider = wrapCarouselGrid(grid, "categories-slider");
      if (slider && !slider.dataset.ready) {
        slider.dataset.ready = "1";
        initCarousel(slider, ".categories-grid");
      }
    });
  }

  function bindProductCards(container) {
    container.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(Number(btn.dataset.add));
      });
    });
    hydrateImages(container);
    observeReveal(container);
    const storeGrid = container.querySelector(".products-grid--store");
    if (!storeGrid) initCarousels(container);
  }

  /* ─── Hero slider ─── */
  function destroyHeroSlider() {
    heroCtrl?.destroy();
    heroCtrl = null;
    clearInterval(heroTimer);
    heroTimer = null;
  }

  function initHeroSlider() {
    destroyHeroSlider();

    const hero = $(".hero");
    const slides = hero ? [...hero.querySelectorAll(".hero__slide")] : [];
    const dots = hero ? [...hero.querySelectorAll(".hero__dot")] : [];
    if (!hero || !slides.length) return;

    heroIndex = slides.findIndex((s) => s.classList.contains("active"));
    if (heroIndex < 0) heroIndex = 0;

    const pauseReasons = new Set();
    let touchStartX = 0;
    let touchStartY = 0;
    hero.style.setProperty("--hero-autoplay-ms", `${CONFIG.heroAutoplayMs}ms`);

    const syncPausedUI = () => {
      const isPaused = pauseReasons.size > 0 || prefersReducedMotion();
      hero.classList.toggle("hero--paused", isPaused);
      const pauseBtn = $("#heroPause");
      if (pauseBtn) {
        const manual = pauseReasons.has("manual");
        pauseBtn.setAttribute("aria-pressed", manual ? "true" : "false");
        pauseBtn.classList.toggle("hero__pause--active", manual);
      }
    };

    const updateAutoplay = () => {
      syncPausedUI();
      if (pauseReasons.size > 0 || prefersReducedMotion() || slides.length < 2) {
        stopAutoplay();
        return;
      }
      startAutoplay();
    };

    const addPause = (reason) => {
      pauseReasons.add(reason);
      updateAutoplay();
    };

    const removePause = (reason) => {
      pauseReasons.delete(reason);
      updateAutoplay();
    };

    function restartDotProgress() {
      const activeDot = dots[heroIndex];
      if (!activeDot || prefersReducedMotion()) return;
      activeDot.classList.remove("is-progressing");
      void activeDot.offsetWidth;
      activeDot.classList.add("is-progressing");
    }

    function goTo(i, { userAction = false } = {}) {
      const next = (i + slides.length) % slides.length;
      if (next === heroIndex && !userAction) return;

      heroIndex = next;
      slides.forEach((s, idx) => {
        const on = idx === heroIndex;
        s.classList.toggle("active", on);
        s.setAttribute("aria-hidden", on ? "false" : "true");
      });
      dots.forEach((d, idx) => {
        const on = idx === heroIndex;
        d.classList.toggle("active", on);
        d.setAttribute("aria-selected", on ? "true" : "false");
        d.classList.toggle("is-progressing", on && !prefersReducedMotion());
      });

      restartDotProgress();
      if (userAction) restartAutoplay();
    }

    function stopAutoplay() {
      clearInterval(heroTimer);
      heroTimer = null;
    }

    function startAutoplay() {
      stopAutoplay();
      heroTimer = setInterval(() => goTo(heroIndex + 1), CONFIG.heroAutoplayMs);
    }

    function restartAutoplay() {
      stopAutoplay();
      updateAutoplay();
    }

    const prevBtn = $("#heroPrev");
    const nextBtn = $("#heroNext");
    const pauseBtn = $("#heroPause");

    prevBtn?.addEventListener("click", () => goTo(heroIndex - 1, { userAction: true }));
    nextBtn?.addEventListener("click", () => goTo(heroIndex + 1, { userAction: true }));
    dots.forEach((dot, i) =>
      dot.addEventListener("click", () => goTo(i, { userAction: true }))
    );

    pauseBtn?.addEventListener("click", () => {
      if (pauseReasons.has("manual")) removePause("manual");
      else addPause("manual");
    });

    hero.addEventListener("mouseenter", () => addPause("hover"));
    hero.addEventListener("mouseleave", () => removePause("hover"));
    hero.addEventListener("focusin", () => addPause("focus"));
    hero.addEventListener("focusout", (e) => {
      if (!hero.contains(e.relatedTarget)) removePause("focus");
    });

    hero.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    hero.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
        const rtl = document.documentElement.dir === "rtl";
        const forward = rtl ? dx > 0 : dx < 0;
        goTo(heroIndex + (forward ? 1 : -1), { userAction: true });
      },
      { passive: true }
    );

    hero.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(heroIndex + (document.documentElement.dir === "rtl" ? 1 : -1), { userAction: true });
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(heroIndex + (document.documentElement.dir === "rtl" ? -1 : 1), { userAction: true });
      }
    });

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) removePause("hidden");
          else addPause("hidden");
        });
      },
      { threshold: 0.2 }
    );
    visibilityObserver.observe(hero);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      if (motionQuery.matches) {
        dots.forEach((d) => d.classList.remove("is-progressing"));
      } else {
        restartDotProgress();
      }
      updateAutoplay();
    };
    motionQuery.addEventListener("change", onMotionChange);

    goTo(heroIndex, { userAction: true });
    updateAutoplay();

    heroCtrl = {
      destroy() {
        stopAutoplay();
        visibilityObserver.disconnect();
        motionQuery.removeEventListener("change", onMotionChange);
      },
    };
  }

  function heroBgHTML(slide) {
    const bases = (slide.imageBases || []).join("|");
    const fallback = slide.imageFallback || "";
    const loaded = slide.imageSrc ? " is-loaded" : "";
    const bgStyle = slide.imageSrc
      ? ` style="background-image:url('${slide.imageSrc.replace(/'/g, "%27")}')"`
      : "";
    return `<div class="hero__bg${loaded}" data-media-bg data-media-bases="${bases}" data-media-fallback="${fallback}"${bgStyle}></div>`;
  }

  function heroHTML() {
    const slides = HERO_SLIDES.map((slide, i) => `
      <div class="hero__slide${i === 0 ? " active" : ""}" data-index="${i}" aria-hidden="${i === 0 ? "false" : "true"}">
        ${heroBgHTML(slide)}
        <div class="hero__overlay"></div>
        <div class="container hero__content">
          <span class="section__eyebrow">${slide.eyebrow[lang]}</span>
          <h1>${slide.title[lang]}</h1>
          <p>${slide.subtitle[lang]}</p>
          <div class="hero__actions">
            <a href="${slide.link}" class="btn btn--primary" data-route="bouquets">${slide.cta[lang]}</a>
            <a href="#/bouquets" class="btn btn--outline" data-route="bouquets">${t("hero.browse")}</a>
          </div>
        </div>
      </div>
    `).join("");

    const dots = HERO_SLIDES.map(
      (_, i) =>
        `<button type="button" class="hero__dot${i === 0 ? " active is-progressing" : ""}" role="tab" aria-selected="${i === 0 ? "true" : "false"}" aria-label="${lang === "ar" ? `الشريحة ${i + 1}` : `Slide ${i + 1}`}" data-index="${i}"></button>`
    ).join("");

    const pauseLabel = lang === "ar" ? "إيقاف التشغيل التلقائي" : "Pause autoplay";

    return `
      <section class="hero" aria-label="Hero" aria-roledescription="carousel" tabindex="0">
        <div class="hero__slides" aria-live="polite">${slides}</div>
        <div class="hero__controls container">
          <button type="button" class="hero__arrow hero__arrow--prev" id="heroPrev" aria-label="${lang === "ar" ? "السابق" : "Previous slide"}">‹</button>
          <div class="hero__dots" role="tablist">${dots}</div>
          <button type="button" class="hero__arrow hero__arrow--next" id="heroNext" aria-label="${lang === "ar" ? "التالي" : "Next slide"}">›</button>
          <button type="button" class="hero__pause" id="heroPause" aria-pressed="false" aria-label="${pauseLabel}" title="${pauseLabel}">
            <span class="hero__pause-icon hero__pause-icon--play" aria-hidden="true">▶</span>
            <span class="hero__pause-icon hero__pause-icon--pause" aria-hidden="true">❚❚</span>
          </button>
        </div>
      </section>`;
  }

  function bridalHoldersSectionHTML() {
    const items = [
      {
        cat: "bridal-holders-natural",
        labelKey: "cat.bridalHolderNatural",
        badge: { ar: "طبيعي", en: "Natural" },
      },
      {
        cat: "bridal-holders-artificial",
        labelKey: "cat.bridalHolderArtificial",
        badge: { ar: "صناعي", en: "Artificial" },
      },
    ];

    return `
      <section class="section bridal-holders reveal" id="bridal-holders">
        <div class="container">
          <header class="section__header">
            <span class="section__eyebrow">${t("section.bridalHolders")}</span>
            <h2 class="section__title">${t("section.bridalHoldersTitle")}</h2>
            <p class="section__subtitle">${t("section.bridalHoldersSub")}</p>
          </header>
          <div class="bridal-holders-grid">
            ${items
              .map((item) => {
                const bases = categoryCoverPaths(item.cat, 1);
                return `
              <a href="#/bouquets?cat=${item.cat}" class="bridal-holder-card" data-route="bouquets">
                <div class="bridal-holder-card__bg" data-media-bases="${bases.join("|")}" data-media-fallback=""></div>
                <div class="bridal-holder-card__overlay"></div>
                <span class="bridal-holder-card__badge">${lang === "ar" ? item.badge.ar : item.badge.en}</span>
                <h3 class="bridal-holder-card__title">${t(item.labelKey)}</h3>
                <span class="bridal-holder-card__cta">${t("hero.shop")} →</span>
              </a>`;
              })
              .join("")}
          </div>
        </div>
      </section>`;
  }

  function occasionFinderHTML() {
    const occasions = [
      { icon: "💒", key: "occ.wedding", cat: "bridal" },
      { icon: "💕", key: "occ.valentine", cat: "valentine" },
      { icon: "🎓", key: "occ.graduation", cat: "graduation" },
      { icon: "👰", key: "occ.bridal", cat: "bridal-holders-natural" },
      { icon: "💍", key: "occ.holder", cat: "bridal-holders-artificial" },
      { icon: "🎁", key: "occ.luxury", cat: "luxury-boxes" },
    ];
    return `
      <section class="occasion-finder reveal">
        <div class="container">
          <header class="occasion-finder__head">
            <h2>${t("occasion.title")}</h2>
            <p>${t("occasion.sub")}</p>
          </header>
          <div class="occasion-grid">
            ${occasions
              .map(
                (o) => `
              <a href="#/bouquets?cat=${o.cat}" class="occasion-card" data-route="bouquets">
                <span class="occasion-card__icon" aria-hidden="true">${o.icon}</span>
                <span class="occasion-card__label">${t(o.key)}</span>
              </a>`
              )
              .join("")}
          </div>
        </div>
      </section>`;
  }

  function trendingSectionHTML() {
    const items = [...PRODUCTS]
      .filter((p) => productHasOffer(p))
      .sort((a, b) => productDiscountPercent(b) - productDiscountPercent(a))
      .slice(0, 8);
    if (!items.length) return "";
    return `
      <section class="trending-section catalog-section">
        <div class="container">
          <span class="trending-section__badge">${t("trending.badge")}</span>
          ${sectionBarHTML(t("trending.title"), "🔥")}
          <div class="trending-scroll">
            ${items
              .map((p) => {
                const pct = productDiscountPercent(p);
                const img = mediaImgTag({
                  bases: p.imageBases,
                  fallback: p.imageFallback,
                  alt: productName(p),
                  className: "trending-card__img",
                  src: p.imageSrc,
                }).replace('width="400" height="500"', 'width="220" height="220"');
                return `
              <a href="#/product/${p.id}" class="trending-card" data-route="product">
                ${img}
                <div class="trending-card__body">
                  <h3>${productName(p)}</h3>
                  <span class="trending-card__off">${pct}% ${t("product.discount")}</span>
                  <span class="trending-card__price">${formatPrice(p.price)} ${CONFIG.currency[lang]}</span>
                </div>
              </a>`;
              })
              .join("")}
          </div>
        </div>
      </section>`;
  }

  function reviewsStripHTML() {
    const reviews = [
      { key: "review.1", author: "review.author1" },
      { key: "review.2", author: "review.author2" },
      { key: "review.3", author: "review.author3" },
    ];
    return `
      <section class="reviews-strip reveal">
        <div class="container">
          ${sectionBarHTML(t("section.reviewsTitle"), "⭐")}
          <div class="reviews-grid">
            ${reviews
              .map(
                (r) => `
              <article class="review-card">
                <div class="review-card__stars" aria-hidden="true">★★★★★</div>
                <p class="review-card__text">"${t(r.key)}"</p>
                <span class="review-card__author">— ${t(r.author)}</span>
              </article>`
              )
              .join("")}
          </div>
        </div>
      </section>`;
  }

  function instagramStripHTML() {
    const picks = [4, 11, 1, 19, 6, 14]
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    const ig = CONFIG.social?.instagram || "#";
    return `
      <section class="insta-strip reveal">
        <div class="container">
          ${sectionBarHTML(t("section.galleryTitle"), "📸")}
          <p class="section__subtitle" style="text-align:center;margin-block-end:1rem">${t("section.gallerySub")}</p>
          <div class="insta-grid">
            ${picks
              .map(
                (p) => `
              <a href="${ig}" class="insta-tile" target="_blank" rel="noopener noreferrer">
                ${mediaImgTag({
                  bases: p.imageBases,
                  fallback: p.imageFallback,
                  alt: productName(p),
                  className: "",
                  src: p.imageSrc,
                }).replace('width="400" height="500"', 'width="300" height="300"')}
                <span class="insta-tile__overlay" aria-hidden="true">📷</span>
              </a>`
              )
              .join("")}
          </div>
          <a href="${ig}" class="btn btn--primary insta-strip__cta" target="_blank" rel="noopener noreferrer">${t("insta.follow")}</a>
        </div>
      </section>`;
  }

  function wishlistView() {
    const items = PRODUCTS.filter((p) => isWishlisted(p.id));
    return `
      <div class="page-hero">
        <div class="container">
          <p class="breadcrumb"><a href="#/" data-route="home">${t("breadcrumb.home")}</a> / ${t("nav.wishlist")}</p>
          <h1 class="section__title">${t("wishlist.title")}</h1>
          <p class="section__subtitle">${t("wishlist.sub")}</p>
        </div>
      </div>
      <section class="section">
        <div class="container">
          ${
            items.length
              ? `<div class="products-grid products-grid--store">${items.map((p, i) => productCardHTML(p, i)).join("")}</div>`
              : `<div class="wishlist-empty"><p>${t("wishlist.empty")}</p><a href="#/bouquets" class="btn btn--primary" data-route="bouquets">${t("hero.browse")}</a></div>`
          }
        </div>
      </section>`;
  }

  /* ─── Views ─── */
  function homeView() {
    return `
      ${heroHTML()}
      ${categoryChipsSliderHTML()}
      ${occasionFinderHTML()}
      ${trendingSectionHTML()}
      ${catalogSectionHTML({ title: t("home.sec.red"), icon: "🌹", category: "valentine", limit: 6 })}
      ${catalogSectionHTML({ title: t("home.sec.colored"), icon: "🌸", category: "special", limit: 6 })}
      ${catalogSectionHTML({ title: t("home.sec.luxury"), icon: "💐", category: "luxury-boxes", limit: 6 })}
      ${catalogSectionHTML({ title: t("home.sec.bridal"), icon: "👰", category: "bridal", limit: 6 })}
      ${catalogSectionHTML({ title: t("home.sec.holders"), icon: "💍", category: "bridal-holders-natural", limit: 6 })}
      ${catalogSectionHTML({ title: t("cat.bridalHolderArtificial"), icon: "✨", category: "bridal-holders-artificial", limit: 6 })}
      ${catalogSectionHTML({ title: t("cat.graduation"), icon: "🎓", category: "graduation", limit: 6 })}
      ${instagramStripHTML()}

`;
  }

  function bouquetsView(category = "all") {
    const filters = [
      { id: "all", key: "cat.all" },
      { id: "bridal-holders-natural", key: "cat.bridalHolderNatural" },
      { id: "bridal-holders-artificial", key: "cat.bridalHolderArtificial" },
      { id: "bridal", key: "cat.bridal" },
      { id: "valentine", key: "cat.valentine" },
      { id: "masks", key: "cat.masks" },
      { id: "graduation", key: "cat.graduation" },
      { id: "luxury-boxes", key: "cat.luxuryBoxes" },
      { id: "special", key: "cat.special" },
    ];

    const filtered =
      category === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);

    const filterButtons = filters
      .map(
        (f) => `
              <button type="button" class="filter-btn${f.id === category ? " active" : ""}" data-cat="${f.id}">
                ${t(f.key)}
              </button>`
      )
      .join("");

    const filterSlider = linksSliderWrap("filter-bar", filterButtons, {
      modifier: "links-slider--filters",
      trackId: "filterBar",
    });

    return `
      <div class="page-hero">
        <div class="container">
          <p class="breadcrumb"><a href="#/" data-route="home">${t("breadcrumb.home")}</a> / ${t("nav.bouquets")}</p>
          <h1 class="section__title">${t("bouquets.title")}</h1>
          <p class="section__subtitle">${t("bouquets.sub")}</p>
        </div>
      </div>
      <section class="section page-toolbar">
        <div class="container">
          ${filterSlider}
          <div class="products-grid products-grid--store" id="productsGrid">
            ${
              filtered.length
                ? filtered.map((p, i) => productCardHTML(p, i)).join("")
                : `<p class="catalog-empty">${lang === "ar" ? "لا توجد منتجات في هذه الفئة." : "No products in this category."}</p>`
            }
          </div>
        </div>
      </section>`;
  }

  function productDetailView(id) {
    const product = PRODUCTS.find((p) => p.id === Number(id));
    if (!product) {
      return `<section class="section container"><p>Product not found. <a href="#/bouquets">Back</a></section>`;
    }

    const colors = product.colors[lang];
    const thumbBases = product.galleryBases.slice(0, 3);
    const mainTag = mediaImgTag({
      bases: thumbBases[0] ? [thumbBases[0]] : product.imageBases,
      fallback: product.imageFallback,
      alt: productName(product),
      className: "media-img product-gallery__hero",
      loading: "eager",
      src: product.imageSrc,
    }).replace("<img", '<img id="mainProductImg"');

    return `
      <section class="product-detail container">
        <p class="breadcrumb">
          <a href="#/" data-route="home">${t("breadcrumb.home")}</a> /
          <a href="#/bouquets" data-route="bouquets">${t("nav.bouquets")}</a> /
          ${productName(product)}
        </p>
        <div class="product-detail__grid reveal">
          <div class="product-gallery">
            <div class="product-gallery__main">${mainTag}</div>
            <div class="product-gallery__thumbs">
              ${thumbBases
                .map(
                  (base, i) => `
                <button type="button" class="product-gallery__thumb${i === 0 ? " active" : ""}" data-thumb-index="${i}">
                  ${mediaImgTag({
                    bases: [base],
                    fallback: product.imageFallback,
                    alt: "",
                    className: "media-img",
                    src: base.includes("/imeg") ? `${base}.jpg` : undefined,
                  })}
                </button>`
                )
                .join("")}
            </div>
          </div>
          <div class="product-detail__info">
            ${productBadge(product) ? `<span class="product-badge">${productBadge(product)}</span>` : ""}
            <h1>${productName(product)}</h1>
            <p class="product-detail__price">${formatPrice(product.price)} ${CONFIG.currency[lang]}</p>
            <p class="product-detail__desc">${productDesc(product)}</p>
            <div class="color-picker">
              <label>${t("product.colors")}</label>
              <div class="color-options" id="colorOptions">
                ${colors
                  .map(
                    (c, i) => `
                  <button type="button" class="color-option${i === 0 ? " active" : ""}" data-color="${c}">${c}</button>`
                  )
                  .join("")}
              </div>
            </div>
            <label>${t("product.qty")}</label>
            <div class="qty-control" id="detailQty">
              <button type="button" data-qty="dec">−</button>
              <input type="number" value="1" min="1" max="99" readonly id="qtyInput">
              <button type="button" data-qty="inc">+</button>
            </div>
            <div class="product-detail__actions">
              <button type="button" class="btn btn--primary" id="detailAddCart">${t("product.add")}</button>
              <a href="#" class="btn btn--whatsapp" id="detailWhatsApp">${t("product.orderWa")}</a>
            </div>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <h2 class="section__title" style="text-align:center;margin-bottom:2rem">${t("section.featuredTitle")}</h2>
          <div class="products-grid">
            ${PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id)
              .slice(0, 4)
              .map((p, i) => productCardHTML(p, i))
              .join("")}
          </div>
        </div>
      </section>`;
  }

  function aboutView() {
    return `
      <div class="page-hero">
        <div class="container">
          <h1 class="section__title">${t("about.title")}</h1>
          <p class="section__subtitle">${t("about.sub")}</p>
        </div>
      </div>
      <section class="section">
        <div class="container about-grid reveal">
          <div>
            <p>${t("about.p1")}</p>
            <p style="margin-top:1rem">${t("about.p2")}</p>
            <div class="about-stats">
              <div class="stat-item"><strong>12K+</strong><span>${t("stat.bouquets")}</span></div>
              <div class="stat-item"><strong>8K+</strong><span>${t("stat.clients")}</span></div>
              <div class="stat-item"><strong>15+</strong><span>${t("stat.years")}</span></div>
            </div>
          </div>
          <div class="about-grid__image">
            ${mediaImgTag({
              bases: categoryCoverPaths("bridal", 1),
              fallback: "",
              alt: t("about.title"),
              src: categoryCoverUrl("bridal", 1),
              className: "media-img about-grid__photo",
              loading: "lazy",
            })}
          </div>
        </div>
      </section>`;
  }

  function contactView() {
    const bouquetOptions = PRODUCTS.map(
      (p) => `<option value="${productName(p)}">${productName(p)} — ${formatPrice(p.price)}</option>`
    ).join("");

    return `
      <div class="page-hero">
        <div class="container">
          <h1 class="section__title">${t("contact.title")}</h1>
          <p class="section__subtitle">${t("contact.sub")}</p>
        </div>
      </div>
      <section class="section">
        <div class="container contact-grid reveal">
          <form class="contact-form" id="contactForm" novalidate>
            <div class="form-group">
              <label for="name">${t("contact.name")}</label>
              <input type="text" id="name" name="name" required autocomplete="name">
            </div>
            <div class="form-group">
              <label for="phone">${t("contact.phone")}</label>
              <input type="tel" id="phone" name="phone" required autocomplete="tel">
            </div>
            <div class="form-group">
              <label for="bouquet">${t("contact.bouquet")}</label>
              <select id="bouquet" name="bouquet">
                <option value="">—</option>
                ${bouquetOptions}
              </select>
            </div>
            <div class="form-group">
              <label for="message">${t("contact.message")}</label>
              <textarea id="message" name="message" rows="4"></textarea>
            </div>
            <p class="form-note" id="formNote"></p>
            <button type="submit" class="btn btn--whatsapp btn--block">${t("contact.send")}</button>
          </form>
          <div>
            <div class="contact-info-card">
              <h3>${t("contact.info")}</h3>
              <ul>
                <li>${CONFIG.phone}</li>
                <li>${CONFIG.email}</li>
                <li>${t("footer.hours")}</li>
              </ul>
            </div>
            <div class="map-placeholder" style="margin-top:1.5rem">${t("contact.map")}</div>
          </div>
        </div>
      </section>`;
  }

  /* ─── Admin panel ─── */
  const CATEGORY_ICONS = {
    bridal: "👰",
    valentine: "🌹",
    masks: "🎭",
    graduation: "🎓",
    "luxury-boxes": "💐",
    special: "✨",
    "bridal-holders-natural": "💍",
    "bridal-holders-artificial": "🌸",
  };

  function isAdminUnlocked() {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
  }

  function ownerSecretLink() {
    const base = `${location.origin}${location.pathname}`;
    const token = CONFIG.admin?.token || "";
    return `${base}#/owner?token=${encodeURIComponent(token)}`;
  }

  function tryOwnerAccess(secret) {
    const s = String(secret || "").trim();
    if (!s) return false;
    if (s === String(CONFIG.admin?.pin || "2025") || s === String(CONFIG.admin?.token || "")) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      return true;
    }
    return false;
  }

  function adminUnlock(pin) {
    return tryOwnerAccess(pin);
  }

  function adminLogout() {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  }

  function adminProductCardHTML(product) {
    const folder = categoryFolderPath(product.category);
    const mediaLabel = product.mediaFile || (product.imageData ? "(uploaded)" : "—");
    const imgSrc = product.imageSrc || product.imageData || "";
    return `
      <article class="admin-product-card" data-admin-product="${product.id}">
        <div class="admin-product-card__img">
          <img src="${imgSrc}" alt="" loading="lazy" onerror="this.style.opacity=0.3">
        </div>
        <div class="admin-product-card__body">
          <h4>${productName(product)}</h4>
          <span class="admin-product-card__meta">#${product.id} · ${mediaLabel}</span>
          <div class="admin-product-card__price">${formatPrice(product.price)} ${CONFIG.currency[lang]}</div>
        </div>
        <div class="admin-product-card__actions">
          <button type="button" class="admin-btn--edit" data-admin-edit="${product.id}">${t("admin.edit")}</button>
          <button type="button" class="admin-btn--danger" data-admin-delete="${product.id}">${t("admin.delete")}</button>
        </div>
      </article>`;
  }

  function adminCategorySectionHTML(category) {
    const label = CATEGORY_LABELS[category];
    const folder = categoryFolderPath(category);
    const items = productsInCategory(category);
    const count = items.length;
    const icon = CATEGORY_ICONS[category] || "📁";

    return `
      <section class="admin-category is-open" data-admin-category="${category}">
        <header class="admin-category__head" data-admin-toggle="${category}">
          <span class="admin-category__icon">${icon}</span>
          <div class="admin-category__title">
            <h3>${label?.ar || category} · ${label?.en || category}</h3>
            <code class="admin-category__folder">${folder}/</code>
          </div>
          <span class="admin-category__count">${count} ${t("admin.products")}</span>
          <span class="admin-category__chevron" aria-hidden="true">▼</span>
        </header>
        <div class="admin-category__body">
          <p class="admin-category__hint">
            ${lang === "ar"
              ? `ضع الصور في المجلد أعلاه بأسماء مثل 1.jpg أو brid1.jpeg ثم أضف المنتج هنا وحدّد المسار.`
              : `Place images in the folder above (e.g. 1.jpg, brid1.jpeg) then add the product here with that path.`}
          </p>
          <div class="admin-products-grid">
            ${items.map((p) => adminProductCardHTML(p)).join("")}
            <button type="button" class="admin-add-slot" data-admin-add="${category}">
              <span>+</span>
              <span>${t("admin.add")}</span>
            </button>
          </div>
        </div>
      </section>`;
  }

  function adminLoginHTML() {
    return `
      <div class="admin-login">
        <label for="adminPin">${t("admin.pin")}</label>
        <input type="password" id="adminPin" autocomplete="off" placeholder="PIN أو Token">
        <p class="admin-form__path-hint">${t("admin.pinHint")}</p>
        <button type="button" class="btn btn--primary btn--block" id="adminUnlockBtn">${t("admin.unlock")}</button>
        <p class="form-note error" id="adminPinError" hidden></p>
      </div>`;
  }

  function adminOffersPanelHTML() {
    const p = storeSettings.promo || DEFAULT_STORE_SETTINGS.promo;
    const rows = [...PRODUCTS]
      .sort((a, b) => a.id - b.id)
      .slice(0, 120)
      .map(
        (pr) => `
      <tr data-offer-row="${pr.id}">
        <td><input type="checkbox" data-offer-check="${pr.id}" ${pr.onOffer ? "checked" : ""}></td>
        <td>#${pr.id} ${productName(pr)}</td>
        <td>${formatPrice(pr.price)}</td>
        <td><input type="number" min="0" step="1" data-offer-compare="${pr.id}" value="${pr.compareAt || ""}" placeholder="—"></td>
        <td class="admin-offer-pct">${productHasOffer(pr) ? productDiscountPercent(pr) + "%" : "—"}</td>
      </tr>`
      )
      .join("");

    return `
      <div class="admin-panel admin-panel--offers" id="adminPanelOffers" hidden>
        <section class="admin-offers-block">
          <h3>${lang === "ar" ? "شريط العروض العلوي" : "Top promo banner"}</h3>
          <form class="admin-form" id="adminPromoForm">
            <label class="admin-check-row"><input type="checkbox" id="adminPromoEnabled" ${p.enabled !== false ? "checked" : ""}> ${t("admin.promoEnabled")}</label>
            <div class="form-group"><label>${t("admin.promoTextAr")}</label><input type="text" id="adminPromoTextAr" value="${p.text_ar || ""}"></div>
            <div class="form-group"><label>${t("admin.promoTextEn")}</label><input type="text" id="adminPromoTextEn" value="${p.text_en || ""}"></div>
            <div class="form-group"><label>${t("admin.promoCtaAr")}</label><input type="text" id="adminPromoCtaAr" value="${p.cta_ar || ""}"></div>
            <div class="form-group"><label>${t("admin.promoLink")}</label><input type="text" id="adminPromoLink" dir="ltr" value="${p.link || "#/bouquets"}"></div>
            <div class="form-group"><label>${t("admin.promoCoupon")}</label><input type="text" id="adminPromoCoupon" value="${p.coupon || ""}"></div>
            <button type="submit" class="btn btn--primary btn--sm">${t("admin.save")}</button>
          </form>
        </section>
        <section class="admin-offers-block">
          <h3>${t("trending.title")}</h3>
          <p class="admin-category__hint">${t("admin.offerHelp")}</p>
          <div class="admin-offers-table-wrap">
            <table class="admin-offers-table">
              <thead><tr>
                <th>${t("admin.onOffer")}</th>
                <th>${lang === "ar" ? "المنتج" : "Product"}</th>
                <th>${t("admin.price")}</th>
                <th>${t("admin.compareAt")}</th>
                <th>%</th>
              </tr></thead>
              <tbody>${rows || `<tr><td colspan="5">${lang === "ar" ? "لا منتجات" : "No products"}</td></tr>`}</tbody>
            </table>
          </div>
          <button type="button" class="btn btn--primary" id="adminSaveOffersBtn">${t("admin.save")}</button>
        </section>
      </div>`;
  }

  function adminDashboardHTML() {
    const total = PRODUCTS.length;
    const withImages = PRODUCTS.filter((p) => p.mediaFile || p.imageData).length;
    const offerCount = PRODUCTS.filter((p) => productHasOffer(p)).length;
    const categories = Object.keys(CATEGORY_FOLDERS);
    const link = ownerSecretLink();

    return `
      <div class="admin-owner-link">
        <strong>${t("admin.ownerLink")}</strong>
        <input type="text" class="admin-owner-link__input" id="adminOwnerLink" readonly value="${link}" dir="ltr">
        <button type="button" class="btn btn--outline btn--sm" id="adminCopyLinkBtn">${lang === "ar" ? "نسخ" : "Copy"}</button>
      </div>
      <div class="admin-tabs" role="tablist">
        <button type="button" class="admin-tab active" data-admin-tab="products">${t("admin.tab.products")}</button>
        <button type="button" class="admin-tab" data-admin-tab="offers">${t("admin.tab.offers")}</button>
      </div>
      <div class="admin-toolbar">
        <div class="admin-stats">
          <span>${lang === "ar" ? "المنتجات" : "Products"}: <strong>${total}</strong></span>
          <span>${lang === "ar" ? "بصور" : "With images"}: <strong>${withImages}</strong></span>
          <span>${lang === "ar" ? "عروض" : "Offers"}: <strong>${offerCount}</strong></span>
        </div>
        <div class="admin-toolbar__actions">
          <button type="button" class="btn btn--outline btn--sm" id="adminExportBtn">${t("admin.export")}</button>
          <button type="button" class="btn btn--outline btn--sm" id="adminImportBtn">${t("admin.import")}</button>
          <button type="button" class="btn btn--outline btn--sm" id="adminResetBtn">${t("admin.reset")}</button>
          <button type="button" class="btn btn--outline btn--sm" id="adminLogoutBtn">${t("admin.logout")}</button>
        </div>
      </div>
      <div class="admin-panel admin-panel--products" id="adminPanelProducts">
        <div class="admin-categories">
          ${categories.map((cat) => adminCategorySectionHTML(cat)).join("")}
        </div>
      </div>
      ${adminOffersPanelHTML()}
      <div class="admin-backup">
        <h3>${lang === "ar" ? "نسخة احتياطية JSON" : "JSON backup"}</h3>
        <textarea id="adminBackupJson" readonly aria-label="Backup"></textarea>
      </div>`;
  }

  function adminModalHTML() {
    return `
      <div class="admin-modal" id="adminModal" hidden>
        <div class="admin-modal__backdrop" data-admin-close></div>
        <div class="admin-modal__panel">
          <h3 id="adminModalTitle">${t("admin.add")}</h3>
          <form class="admin-form" id="adminProductForm">
            <input type="hidden" id="adminProductId" value="">
            <input type="hidden" id="adminProductCategory" value="">
            <div class="form-group">
              <label for="adminNameAr">${t("admin.nameAr")}</label>
              <input type="text" id="adminNameAr" required>
            </div>
            <div class="form-group">
              <label for="adminNameEn">${t("admin.nameEn")}</label>
              <input type="text" id="adminNameEn">
            </div>
            <div class="form-group">
              <label for="adminPrice">${t("admin.price")}</label>
              <input type="number" id="adminPrice" min="0" step="1" required>
            </div>
            <div class="form-group">
              <label for="adminCompareAt">${t("admin.compareAt")}</label>
              <input type="number" id="adminCompareAt" min="0" step="1" placeholder="—">
            </div>
            <label class="admin-check-row"><input type="checkbox" id="adminOnOffer"> ${t("admin.onOffer")}</label>
            <div class="form-group">
              <label for="adminMediaPath">${t("admin.imagePath")}</label>
              <input type="text" id="adminMediaPath" dir="ltr" placeholder="bridal/8.jpg">
              <p class="admin-form__path-hint" id="adminPathHint"></p>
            </div>
            <div class="form-group">
              <label for="adminImageFile">${t("admin.upload")}</label>
              <input type="file" id="adminImageFile" accept="image/jpeg,image/png,image/webp">
              <div class="admin-form__preview" id="adminImagePreview" hidden>
                <img id="adminPreviewImg" alt="">
              </div>
            </div>
            <div class="admin-form__actions">
              <button type="submit" class="btn btn--primary">${t("admin.save")}</button>
              <button type="button" class="btn btn--outline" data-admin-close>${lang === "ar" ? "إلغاء" : "Cancel"}</button>
            </div>
          </form>
        </div>
      </div>`;
  }

  function adminView() {
    return `
      <div class="page-hero admin-hero">
        <div class="container">
          <span class="admin-hero__icon" aria-hidden="true">⚙️</span>
          <h1>${t("admin.title")}</h1>
          <p>${t("admin.sub")}</p>
        </div>
      </div>
      <section class="section admin-page">
        <div class="container">
          ${isAdminUnlocked() ? adminDashboardHTML() : adminLoginHTML()}
        </div>
      </section>
      ${adminModalHTML()}`;
  }

  function openAdminModal(category, productId = null) {
    const modal = $("#adminModal");
    const product = productId ? getProductById(productId) : null;
    $("#adminProductId").value = product?.id || "";
    $("#adminProductCategory").value = category;
    $("#adminNameAr").value = product?.name_ar || "";
    $("#adminNameEn").value = product?.name_en || "";
    $("#adminPrice").value = product?.price || inferCategoryPrice(category, productsInCategory(category).length + 1);
    const compareEl = $("#adminCompareAt");
    const offerEl = $("#adminOnOffer");
    if (compareEl) compareEl.value = product?.compareAt || "";
    if (offerEl) offerEl.checked = Boolean(product?.onOffer);
    $("#adminMediaPath").value = product?.mediaFile || suggestMediaPath(category);
    $("#adminPathHint").textContent = `${categoryFolderPath(category)}/`;
    $("#adminImageFile").value = "";
    const preview = $("#adminImagePreview");
    const previewImg = $("#adminPreviewImg");
    if (product?.imageData) {
      preview.hidden = false;
      previewImg.src = product.imageData;
    } else if (product?.imageSrc) {
      preview.hidden = false;
      previewImg.src = product.imageSrc;
    } else {
      preview.hidden = true;
      previewImg.src = "";
    }
    $("#adminModalTitle").textContent = product ? t("admin.edit") : t("admin.add");
    modal?.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeAdminModal() {
    $("#adminModal")?.setAttribute("hidden", "");
    document.body.style.overflow = "";
  }

  function readImageFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  let adminGlobalBound = false;

  function initAdminGlobalHandlers() {
    if (adminGlobalBound) return;
    adminGlobalBound = true;

    document.addEventListener("click", (e) => {
      if (e.target.closest("#adminUnlockBtn")) {
        const pinInput = $("#adminPin");
        const secret = pinInput?.value || "";
        const err = $("#adminPinError");
        if (tryOwnerAccess(secret)) {
          if (err) err.hidden = true;
          renderRoute();
          showToast(lang === "ar" ? "مرحباً بك" : "Welcome");
        } else if (err) {
          err.textContent = t("admin.wrongPin");
          err.hidden = false;
        }
        return;
      }

      if (!isAdminUnlocked()) return;

      if (e.target.closest("#adminLogoutBtn")) {
        adminLogout();
        renderRoute();
        return;
      }
      if (e.target.closest("#adminResetBtn")) {
        if (!confirm(t("admin.resetConfirm"))) return;
        resetCatalogToDefault();
        renderRoute();
        showToast(t("admin.saved"));
        return;
      }
      if (e.target.closest("#adminCopyLinkBtn")) {
        const input = $("#adminOwnerLink");
        if (input) {
          input.select();
          navigator.clipboard?.writeText(input.value).then(() => showToast(lang === "ar" ? "تم النسخ" : "Copied"));
        }
        return;
      }
      if (e.target.closest("#adminExportBtn")) {
        const json = JSON.stringify(
          {
            version: 3,
            products: PRODUCTS,
            categoryMedia: CATEGORY_MEDIA,
            categoryProductIds: CATEGORY_PRODUCT_IDS,
            storeSettings,
          },
          null,
          2
        );
        const ta = $("#adminBackupJson");
        if (ta) ta.value = json;
        navigator.clipboard?.writeText(json).then(() => showToast(t("admin.export")));
        return;
      }
      if (e.target.closest("#adminImportBtn")) {
        const raw = $("#adminBackupJson")?.value?.trim() || prompt(lang === "ar" ? "الصق JSON:" : "Paste JSON:");
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw);
          if (!parsed.products?.length) throw new Error("invalid");
          applyCatalogSnapshot(parsed);
          renderRoute();
          showToast(t("admin.import"));
        } catch {
          showToast(lang === "ar" ? "ملف غير صالح" : "Invalid backup");
        }
        return;
      }
      if (e.target.closest("#adminSaveOffersBtn")) {
        $$("[data-offer-row]").forEach((row) => {
          const id = Number(row.dataset.offerRow);
          const product = getProductById(id);
          if (!product) return;
          product.onOffer = row.querySelector(`[data-offer-check="${id}"]`)?.checked || false;
          const cmp = row.querySelector(`[data-offer-compare="${id}"]`)?.value;
          product.compareAt = cmp ? Number(cmp) : null;
        });
        persistCatalog();
        rebuildCatalog();
        renderRoute();
        showToast(t("admin.saved"));
        return;
      }

      const inAdmin = e.target.closest(".admin-page, .admin-modal, #adminModal");
      if (!inAdmin) return;

      const tab = e.target.closest("[data-admin-tab]");
      if (tab) {
        $$(".admin-tab").forEach((tb) => tb.classList.toggle("active", tb === tab));
        const panel = tab.dataset.adminTab;
        $("#adminPanelProducts")?.toggleAttribute("hidden", panel !== "products");
        $("#adminPanelOffers")?.toggleAttribute("hidden", panel !== "offers");
        return;
      }

      const toggle = e.target.closest("[data-admin-toggle]");
      if (toggle) {
        toggle.closest(".admin-category")?.classList.toggle("is-open");
        return;
      }

      const addBtn = e.target.closest("[data-admin-add]");
      if (addBtn) {
        openAdminModal(addBtn.dataset.adminAdd);
        return;
      }

      const editBtn = e.target.closest("[data-admin-edit]");
      if (editBtn) {
        const product = getProductById(editBtn.dataset.adminEdit);
        if (product) openAdminModal(product.category, product.id);
        return;
      }

      const delBtn = e.target.closest("[data-admin-delete]");
      if (delBtn) {
        if (!confirm(t("admin.deleteConfirm"))) return;
        deleteCatalogProduct(delBtn.dataset.adminDelete);
        renderRoute();
        showToast(t("admin.saved"));
        return;
      }

      if (e.target.closest("[data-admin-close]")) closeAdminModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && $("#adminPin") && document.activeElement === $("#adminPin")) {
        $("#adminUnlockBtn")?.click();
      }
    });

    document.addEventListener("submit", (e) => {
      if (e.target.id === "adminPromoForm") {
        e.preventDefault();
        storeSettings.promo = {
          enabled: $("#adminPromoEnabled")?.checked ?? true,
          text_ar: $("#adminPromoTextAr")?.value.trim() || "",
          text_en: $("#adminPromoTextEn")?.value.trim() || "",
          cta_ar: $("#adminPromoCtaAr")?.value.trim() || "",
          cta_en: $("#adminPromoCtaAr")?.value.trim() || "",
          link: $("#adminPromoLink")?.value.trim() || "#/bouquets",
          coupon: $("#adminPromoCoupon")?.value.trim() || "",
        };
        applyStoreSettings();
        persistCatalog();
        document.body.classList.remove("promo-visible");
        $("#promoBar")?.classList.remove("is-visible");
        initPromoBar();
        showToast(t("admin.saved"));
        return;
      }

      if (e.target.id === "adminProductForm") {
        e.preventDefault();
        handleAdminProductSubmit();
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target.id !== "adminImageFile") return;
      handleAdminImageFileChange(e);
    });
  }

  async function handleAdminImageFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const maxKb = CONFIG.admin?.maxImageDataKb || 400;
    if (file.size > maxKb * 1024) {
      showToast(lang === "ar" ? `الحد ${maxKb} ك.ب` : `Max ${maxKb} KB`);
      e.target.value = "";
      return;
    }
    const dataUrl = await readImageFileAsDataUrl(file);
    const preview = $("#adminImagePreview");
    const previewImg = $("#adminPreviewImg");
    if (preview) preview.hidden = false;
    if (previewImg) {
      previewImg.src = dataUrl;
      previewImg.dataset.pendingData = dataUrl;
    }
  }

  async function handleAdminProductSubmit() {
    const id = $("#adminProductId")?.value;
    const category = $("#adminProductCategory")?.value;
    const name_ar = $("#adminNameAr")?.value.trim();
    const name_en = $("#adminNameEn")?.value.trim();
    const price = Number($("#adminPrice")?.value);
    const compareRaw = $("#adminCompareAt")?.value;
    const compareAt = compareRaw ? Number(compareRaw) : null;
    const onOffer = $("#adminOnOffer")?.checked || false;
    let mediaFile = ($("#adminMediaPath")?.value || "").trim().replace(/^assets\/images\/products\//, "");
    const pendingData = $("#adminPreviewImg")?.dataset.pendingData;
    const file = $("#adminImageFile")?.files?.[0];
    let imageData = pendingData || null;

    if (file && !imageData) {
      const maxKb = CONFIG.admin?.maxImageDataKb || 400;
      if (file.size <= maxKb * 1024) {
        imageData = await readImageFileAsDataUrl(file);
      }
    }

    if (id) {
      const patch = { name_ar, name_en, price, onOffer, compareAt: compareAt || null };
      if (imageData) {
        patch.imageData = imageData;
        patch.mediaFile = null;
      } else if (mediaFile) {
        patch.mediaFile = mediaFile;
        patch.imageData = null;
      }
      updateCatalogProduct(Number(id), patch);
    } else {
      addCatalogProduct({
        category,
        name_ar,
        name_en,
        price,
        compareAt: compareAt || null,
        onOffer,
        mediaFile: imageData ? null : mediaFile,
        imageData,
      });
    }

    closeAdminModal();
    renderRoute();
    showToast(t("admin.saved"));
  }

  function bindAdminPanel() {
    if (!isAdminUnlocked()) return;
    const backupTa = $("#adminBackupJson");
    if (backupTa) {
      backupTa.value = JSON.stringify(
        {
          version: 3,
          products: PRODUCTS,
          categoryMedia: CATEGORY_MEDIA,
          categoryProductIds: CATEGORY_PRODUCT_IDS,
          storeSettings,
        },
        null,
        2
      );
    }
  }

  /* ─── Router ─── */
  function parseRoute() {
    const raw = location.hash.slice(1) || "/";
    const qIndex = raw.indexOf("?");
    const pathPart = qIndex >= 0 ? raw.slice(0, qIndex) : raw;
    const queryPart = qIndex >= 0 ? raw.slice(qIndex + 1) : "";
    const parts = pathPart.replace(/^\//, "").split("/").filter(Boolean);
    const query = new URLSearchParams(queryPart);
    let page = parts[0] || "home";
    if (page === "admin") page = "owner";
    const token = query.get("token") || query.get("key");
    return {
      page,
      id: parts[1],
      cat: query.get("cat") || "all",
      token,
    };
  }

  function setActiveNav(page) {
    $$(".nav-link").forEach((link) => {
      const route = link.dataset.route;
      link.classList.toggle("active", route === page || (page === "product" && route === "bouquets"));
    });
  }

  function renderRoute() {
    const route = parseRoute();
    const app = $("#app");
    if (!app) return;

    destroyHeroSlider();
    destroyCarousels();
    destroyLinksSliders();
    let html = "";

    switch (route.page) {
      case "home":
      case "":
        html = homeView();
        setActiveNav("home");
        break;
      case "bouquets":
        html = bouquetsView(route.cat);
        setActiveNav("bouquets");
        break;
      case "product":
        html = productDetailView(route.id);
        setActiveNav("bouquets");
        break;
      case "about":
        html = aboutView();
        setActiveNav("about");
        break;
      case "contact":
        html = contactView();
        setActiveNav("contact");
        break;
      case "wishlist":
        html = wishlistView();
        setActiveNav("wishlist");
        break;
      case "owner":
      case "admin":
        if (route.token) tryOwnerAccess(route.token);
        html = adminView();
        setActiveNav("");
        break;
      default:
        html = homeView();
        setActiveNav("home");
    }

    app.innerHTML = html;
    window.scrollTo({ top: 0, behavior: "auto" });

    afterRender(route);
  }

  function afterRender(route) {
    const app = $("#app");

    if (route.page === "home" || route.page === "") {
      initHeroSlider();
    }

    bindProductCards(app);
    syncWishlistButtons(app);

    if (route.page === "product" && route.id) {
      bindProductDetail(route.id);
    }

    if (route.page === "contact") {
      bindContactForm();
    }

    if (route.page === "admin") {
      bindAdminPanel();
    }

    hydrateImages(app);
    observeReveal(app);
    initLinksSliders(app);
    updateWhatsAppLinks();

    if ((route.page === "home" || route.page === "") && HERO_SLIDES[0]?.imageSrc) {
      let link = document.querySelector('link[rel="preload"][as="image"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "preload";
        link.as = "image";
        document.head.appendChild(link);
      }
      link.href = HERO_SLIDES[0].imageSrc;
    }
  }

  function bindProductDetail(id) {
    const product = PRODUCTS.find((p) => p.id === Number(id));
    if (!product) return;

    let selectedColor = product.colors[lang][0];
    let qty = 1;

    $$(".product-gallery__thumb").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        $$(".product-gallery__thumb").forEach((t) => t.classList.remove("active"));
        thumb.classList.add("active");
        const thumbImg = thumb.querySelector("img.is-loaded, img[src^='http'], img[src*='assets/']");
        const main = $("#mainProductImg");
        if (thumbImg?.src && main) {
          main.src = thumbImg.src;
          main.classList.add("is-loaded");
          main.closest(".product-gallery__main")?.classList.add("has-image");
        }
      });
    });

    $$(".color-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".color-option").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedColor = btn.dataset.color;
      });
    });

    const qtyInput = $("#qtyInput");
    $("#detailQty")?.addEventListener("click", (e) => {
      const action = e.target.dataset.qty;
      if (action === "inc" && qty < 99) qty++;
      if (action === "dec" && qty > 1) qty--;
      qtyInput.value = qty;
    });

    $("#detailAddCart")?.addEventListener("click", () => {
      addToCart(product.id, qty, selectedColor);
    });

    $("#detailWhatsApp")?.addEventListener("click", (e) => {
      e.preventDefault();
      const msg = buildOrderMessage({
        products: `• ${productName(product)} (${selectedColor}) × ${qty} — ${formatPrice(product.price * qty)} ${CONFIG.currency[lang]}`,
      });
      window.open(whatsappUrl(msg), "_blank");
    });


  }

  function bindContactForm() {
    const form = $("#contactForm");
    if (!form) return;

    if (sessionStorage.getItem("amarls-checkout") === "1" && cart.length > 0) {
      const summary = cart
        .map((item) => {
          const name = lang === "ar" ? item.name_ar : item.name_en;
          return `${name} × ${item.qty}`;
        })
        .join(", ");
      const msgField = $("#message");
      if (msgField) {
        msgField.value =
          (lang === "ar" ? "طلب من السلة: " : "Cart order: ") + summary;
      }
      sessionStorage.removeItem("amarls-checkout");
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#name").value.trim();
      const phone = $("#phone").value.trim();
      const note = $("#formNote");

      if (!name || !phone) {
        note.textContent = t("toast.form");
        note.className = "form-note error";
        return;
      }

      const bouquet = $("#bouquet").value;
      const message = $("#message").value.trim();
      const notes = [bouquet && `${lang === "ar" ? "الباقة" : "Bouquet"}: ${bouquet}`, message]
        .filter(Boolean)
        .join("\n");

      const msg = buildOrderMessage({ name, phone, notes });
      window.open(whatsappUrl(msg), "_blank");
      note.textContent = "";
      note.className = "form-note success";
    });
  }

  function updateWhatsAppLinks() {
    const defaultMsg = buildOrderMessage();
    const url = whatsappUrl(defaultMsg);
    $("#fabWhatsApp")?.setAttribute("href", url);
    $("#headerWhatsApp")?.setAttribute("href", url);
  }

  /* ─── Scroll reveal ─── */
  let revealObserver;

  function observeReveal(root = document) {
    if (revealObserver) revealObserver.disconnect();

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible", "revealed");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    root.querySelectorAll(".reveal, .product-card").forEach((el) => revealObserver.observe(el));
  }

  /* ─── Header scroll & mobile nav ─── */
  function setMobileNavOpen(open) {
    const menu = $("#navMenu");
    const toggle = $("#navToggle");
    const overlay = $("#navOverlay");
    if (!menu) return;
    menu.classList.toggle("open", open);
    toggle?.classList.toggle("active", open);
    toggle?.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open);
    overlay?.setAttribute("aria-hidden", open ? "false" : "true");
  }

  function initHeader() {
    const header = $("#header");
    window.addEventListener("scroll", () => {
      header?.classList.toggle("scrolled", window.scrollY > 40);
    });

    const toggle = $("#navToggle");
    const menu = $("#navMenu");
    const overlay = $("#navOverlay");

    const closeNav = () => setMobileNavOpen(false);

    toggle?.addEventListener("click", () => {
      setMobileNavOpen(!menu?.classList.contains("open"));
    });

    overlay?.addEventListener("click", closeNav);

    menu?.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768) closeNav();
    });
  }

  function initGlobal() {
    $("#year").textContent = new Date().getFullYear();

    $$(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.dataset.lang));
    });

    $("#themeToggle")?.addEventListener("click", toggleTheme);

    $("#cartBtn")?.addEventListener("click", openCart);
    $("#cartClose")?.addEventListener("click", closeCart);
    $("#cartOverlay")?.addEventListener("click", closeCart);

    $("#checkoutBtn")?.addEventListener("click", () => {
      if (cart.length === 0) {
        showToast(t("toast.empty"));
        return;
      }
      closeCart();
      sessionStorage.setItem("amarls-checkout", "1");
      location.hash = "#/contact";
    });

    document.addEventListener("click", (e) => {
      const link = e.target.closest("[data-route]");
      if (link && link.hash) setMobileNavOpen(false);
    });

    window.addEventListener("hashchange", () => {
      const r = parseRoute();
      if (r.token) tryOwnerAccess(r.token);
      renderRoute();
    });

    $("#wishlistBtn")?.addEventListener("click", () => {
      location.hash = "#/wishlist";
    });

    $("#app")?.addEventListener("click", (e) => {
      const wishBtn = e.target.closest("[data-wishlist]");
      if (wishBtn) {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(wishBtn.dataset.wishlist);
        return;
      }
      const qvBtn = e.target.closest("[data-quickview]");
      if (qvBtn) {
        e.preventDefault();
        e.stopPropagation();
        openQuickView(qvBtn.dataset.quickview);
        return;
      }
      const btn = e.target.closest(".filter-btn");
      if (!btn || !$("#filterBar")?.contains(btn)) return;
      const cat = btn.dataset.cat;
      location.hash = cat === "all" ? "#/bouquets" : `#/bouquets?cat=${cat}`;
    });
  }

  /* ─── Bootstrap ─── */
  function init() {
    const bootRoute = parseRoute();
    if (bootRoute.token) tryOwnerAccess(bootRoute.token);
    applyTheme();
    applyLanguage(true);
    applyStoreSettings();
    initHeader();
    initGlobal();
    initAdminGlobalHandlers();
    initSearch();
    initQuickView();
    initPromoBar();
    updateSocialLinks();
    updateWishlistUI();
    initLightbox();
    hydrateImages(document);
    updateCartUI();

    if (!location.hash || location.hash === "#") {
      location.hash = "#/";
    }
    renderRoute();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
