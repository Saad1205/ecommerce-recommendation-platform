
// Curated 18-product catalog with verified Unsplash imagery and concrete specs

export const DEFAULT_CATEGORIES = [
  { id: 1, name: "Electronics", slug: "electronics" },
  { id: 2, name: "Accessories", slug: "accessories" },
  { id: 3, name: "Home Office", slug: "home-office" }
];


export const CATALOG_PRODUCTS = [
  {
    id: 1,
    name: "Wireless Noise-Cancelling Headphones",
    category: 1,
    category_name: "Electronics",
    price: 199.99,
    originalPrice: 249.99,
    rating: 4.9,
    reviewCount: 312,
    stock: 25,
    badge: "Best Seller",
    description: "Active noise cancellation with 40-hour battery life and plush memory-foam earcups.",
    image_url:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 2,
    name: "Mechanical Gaming Keyboard",
    category: 1,
    category_name: "Electronics",
    price: 129.50,
    rating: 4.8,
    reviewCount: 218,
    stock: 40,
    badge: "Best Seller",
    description: "Hot-swappable tactile switches, per-key RGB backlight, and brushed aluminum frame.",
    image_url:
      "https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 3,
    name: "4K Ultra-Wide Monitor",
    category: 1,
    category_name: "Electronics",
    price: 449.00,
    originalPrice: 529.00,
    rating: 4.9,
    reviewCount: 164,
    stock: 15,
    badge: "Sale",
    description: "34-inch IPS curved display with 99% sRGB color accuracy and USB-C power delivery.",
    image_url:
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 4,
    name: "USB-C Multiport Hub",
    category: 2,
    category_name: "Accessories",
    price: 39.99,
    rating: 4.7,
    reviewCount: 195,
    stock: 60,
    description: "7-in-1 aluminum adapter with 4K HDMI, 100W PD charging, SD reader, and 3x USB 3.0.",
    image_url:
      "https://images.unsplash.com/photo-1618410320928-25228d811631?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 5,
    name: "Ergonomic Wireless Mouse",
    category: 2,
    category_name: "Accessories",
    price: 59.99,
    rating: 4.8,
    reviewCount: 274,
    stock: 50,
    badge: "Best Seller",
    description: "Sculpted wireless mouse with silent clicks, 4000 DPI sensor, and dual-device pairing.",
    image_url:
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 6,
    name: "Laptop Cooling Stand",
    category: 3,
    category_name: "Home Office",
    price: 34.99,
    rating: 4.7,
    reviewCount: 143,
    stock: 35,
    description: "Aluminum stand with 6 height levels, open airflow design, fits laptops up to 17 inches.",
    image_url:
      "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 7,
    name: "LED Desk Lamp",
    category: 3,
    category_name: "Home Office",
    price: 45.00,
    rating: 4.8,
    reviewCount: 129,
    stock: 30,
    badge: "New",
    description: "Eye-care dimmable LED bar with 5 color temperatures, touch slider, and USB charging port.",
    image_url:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 8,
    name: "Smart Fitness Watch Pro",
    category: 1,
    category_name: "Electronics",
    price: 179.00,
    rating: 4.8,
    reviewCount: 204,
    stock: 22,
    badge: "New",
    description: "AMOLED always-on display, built-in GPS, heart-rate tracking, and 7-day battery life.",
    image_url:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 9,
    name: "True Wireless Earbuds ANC",
    category: 1,
    category_name: "Electronics",
    price: 119.99,
    originalPrice: 149.99,
    rating: 4.7,
    reviewCount: 389,
    stock: 45,
    badge: "Sale",
    description: "Pocket-sized ANC earbuds with transparency mode, IPX5 water resistance, and 30h case.",
    image_url:
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 10,
    name: "Portable Bluetooth Speaker",
    category: 1,
    category_name: "Electronics",
    price: 69.99,
    originalPrice: 89.99,
    rating: 4.6,
    reviewCount: 152,
    stock: 38,
    badge: "Sale",
    description: "360-degree stereo sound, IP67 waterproof shell, and 18 hours of continuous playback.",
    image_url:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 11,
    name: "4K Streaming Webcam",
    category: 1,
    category_name: "Electronics",
    price: 94.50,
    rating: 4.7,
    reviewCount: 117,
    stock: 28,
    description: "Ultra-HD 4K 30fps sensor with dual noise-reducing mics and magnetic privacy cover.",
    image_url:
      "https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 12,
    name: "20,000mAh Fast Power Bank",
    category: 2,
    category_name: "Accessories",
    price: 49.99,
    rating: 4.9,
    reviewCount: 261,
    stock: 55,
    badge: "Best Seller",
    description: "65W USB-C PD portable battery that charges laptops, tablets, and phones simultaneously.",
    image_url:
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 13,
    name: "GaN 65W Fast Wall Charger",
    category: 2,
    category_name: "Accessories",
    price: 32.99,
    rating: 4.8,
    reviewCount: 188,
    stock: 70,
    badge: "New",
    description: "Ultra-compact 3-port GaN charger with foldable prongs and smart power allocation.",
    image_url:
      "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 14,
    name: "Extended Wool Desk Mat",
    category: 2,
    category_name: "Accessories",
    price: 29.50,
    rating: 4.6,
    reviewCount: 94,
    stock: 42,
    description: "35x16 inch merino-felt desk pad with non-slip rubber base for keyboard and mouse.",
    image_url:
      "https://images.unsplash.com/photo-1527443195645-1133f7f28990?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 15,
    name: "Hard-Shell Tech Organizer Pouch",
    category: 2,
    category_name: "Accessories",
    price: 24.99,
    originalPrice: 34.99,
    rating: 4.7,
    reviewCount: 136,
    stock: 48,
    badge: "Sale",
    description: "Water-resistant travel case with elastic cable loops and padded SSD compartments.",
    image_url:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 16,
    name: "Ergonomic Mesh Office Chair",
    category: 3,
    category_name: "Home Office",
    price: 289.00,
    originalPrice: 349.00,
    rating: 4.9,
    reviewCount: 247,
    stock: 12,
    badge: "Best Seller",
    description: "Breathable lumbar-support mesh back, 3D adjustable armrests, and smooth tilt lock.",
    image_url:
      "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 17,
    name: "Electric Standing Desk 55\"",
    category: 3,
    category_name: "Home Office",
    price: 379.00,
    rating: 4.8,
    reviewCount: 176,
    stock: 10,
    badge: "New",
    description: "Whisper-quiet dual motors, 4 memory height presets, and solid walnut-finish top.",
    image_url:
      "https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=600&q=80&auto=format&fit=crop"
  },
  {
    id: 18,
    name: "Dual-Arm Monitor Mount",
    category: 3,
    category_name: "Home Office",
    price: 74.99,
    originalPrice: 94.99,
    rating: 4.7,
    reviewCount: 109,
    stock: 26,
    badge: "Sale",
    description: "Gas-spring VESA mount for two 17–32 inch screens with built-in cable management.",
    image_url:
      "https://images.unsplash.com/photo-1547119957-637f8679db1e?w=600&q=80&auto=format&fit=crop"
  }
];


// Bulletproof inline SVG illustration used if any remote image fails to load

export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#EEF2FF"/>
          <stop offset="100%" stop-color="#F1F5F9"/>
        </linearGradient>
      </defs>
      <rect width="600" height="450" fill="url(#bg)"/>
      <circle cx="300" cy="200" r="72" fill="#E0E7FF"/>
      <rect x="258" y="166" width="84" height="68" rx="12" fill="#4F46E5" opacity="0.9"/>
      <circle cx="284" cy="190" r="8" fill="#FFFFFF"/>
      <path d="M266 222 L292 198 L310 214 L322 204 L334 222 Z" fill="#FFFFFF"/>
      <text x="300" y="315" text-anchor="middle" fill="#475569" font-family="sans-serif" font-size="18" font-weight="600">
        ShopSmart Tech
      </text>
    </svg>`
  );


// Enrich a backend product with curated specs, imagery, rating, reviewCount, and badge

export const enrichProduct = (product) => {

  if (!product) {
    return product;
  }

  const nameLower = (product.name || "").toLowerCase();

  const match =
    CATALOG_PRODUCTS.find((item) => item.name.toLowerCase() === nameLower) ||
    CATALOG_PRODUCTS.find((item) => item.id === Number(product.id));

  const hasCustomImage =
    product.image_url && product.image_url.trim() !== "";

  const isGenericDescription =
    !product.description ||
    product.description.toLowerCase().startsWith("high-quality ");

  const hasBackendReviews = Number(product.review_count || 0) > 0;

  return {
    ...product,
    image_url: hasCustomImage
      ? product.image_url
      : match?.image_url || FALLBACK_PRODUCT_IMAGE,
    description:
      isGenericDescription && match?.description
        ? match.description
        : product.description,
    rating: hasBackendReviews
      ? Number(product.average_rating).toFixed(1)
      : product.rating || match?.rating || 4.7,
    reviewCount: hasBackendReviews
      ? Number(product.review_count)
      : product.reviewCount || match?.reviewCount || 85,
    badge: product.badge || match?.badge || null,
    originalPrice: product.originalPrice || match?.originalPrice || null,
    isBackendProduct: product.isBackendProduct ?? true
  };

};


// Merge backend products with the remaining curated catalog so 18 rich items are always available

export const mergeWithCatalog = (backendProducts = []) => {

  const enrichedBackend = backendProducts.map((item) =>
    enrichProduct({ ...item, isBackendProduct: true })
  );

  const existingNames = new Set(
    enrichedBackend.map((item) => item.name.toLowerCase())
  );

  const extraProducts = CATALOG_PRODUCTS.filter(
    (item) => !existingNames.has(item.name.toLowerCase())
  ).map((item) => ({
    ...item,
    isBackendProduct: false
  }));

  return [...enrichedBackend, ...extraProducts];

};


// Look up a product from the local catalog fallback (used if a user opens a catalog-only item detail)

export const findCatalogProductById = (id) => {

  const found = CATALOG_PRODUCTS.find((item) => String(item.id) === String(id));

  return found ? { ...found, isBackendProduct: false } : null;

};


// Pick the best image URL for any product

export const getProductImage = (product) => {

  const enriched = enrichProduct(product);

  return enriched?.image_url || FALLBACK_PRODUCT_IMAGE;

};


// Handle broken remote image URLs gracefully

export const handleImageError = (event) => {

  event.currentTarget.onerror = null;
  event.currentTarget.src = FALLBACK_PRODUCT_IMAGE;

};


// Deterministic AI match score computed from logged-in user + catalog categories

export const computeAiMatchScore = (user, products = []) => {

  if (!user?.username) {
    return null;
  }

  let hash = 0;

  for (let i = 0; i < user.username.length; i += 1) {
    hash = (hash * 31 + user.username.charCodeAt(i)) % 1000;
  }

  const categoryBonus = Math.min(products.length, 4);

  return 91 + ((hash + categoryBonus) % 8);

};
