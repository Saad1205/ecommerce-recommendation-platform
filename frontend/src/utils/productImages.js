
// Curated high-resolution product photos mapped by product keyword and category

const PRODUCT_IMAGE_MAP = [
  {
    keyword: "headphone",
    url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"
  },
  {
    keyword: "keyboard",
    url: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80"
  },
  {
    keyword: "monitor",
    url: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80"
  },
  {
    keyword: "hub",
    url: "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=80"
  },
  {
    keyword: "usb",
    url: "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=80"
  },
  {
    keyword: "mouse",
    url: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80"
  },
  {
    keyword: "stand",
    url: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=800&q=80"
  },
  {
    keyword: "laptop",
    url: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=800&q=80"
  },
  {
    keyword: "lamp",
    url: "https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&w=800&q=80"
  }
];


const CATEGORY_IMAGE_MAP = {
  electronics:
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
  accessories:
    "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80",
  "home office":
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80"
};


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


// Pick the best image URL for a product (uses backend image_url first, then smart fallback)

export const getProductImage = (product) => {

  if (product?.image_url && product.image_url.trim() !== "") {
    return product.image_url;
  }

  const name = (product?.name || "").toLowerCase();

  for (const item of PRODUCT_IMAGE_MAP) {
    if (name.includes(item.keyword)) {
      return item.url;
    }
  }

  const category = (product?.category_name || "").toLowerCase();

  if (CATEGORY_IMAGE_MAP[category]) {
    return CATEGORY_IMAGE_MAP[category];
  }

  return FALLBACK_PRODUCT_IMAGE;

};


// Handle broken remote image URLs gracefully

export const handleImageError = (event) => {

  event.currentTarget.onerror = null;
  event.currentTarget.src = FALLBACK_PRODUCT_IMAGE;

};


// Simple consistent star rating for visual polish (4.6 to 4.9)

export const getProductRating = (productId) => {

  const ratings = ["4.9", "4.8", "4.7", "4.9", "4.8", "4.6", "4.8"];
  const index = Math.abs(Number(productId) || 0) % ratings.length;

  return ratings[index];

};
