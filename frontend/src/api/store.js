import apiClient from "./client";

// Helper so paginated DRF responses ({ results: [...] }) and plain arrays both work
const extractList = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  return data?.results || [];
};

// Catalog
export const getCategories = async () => {
  const { data } = await apiClient.get("/categories/");
  return extractList(data);
};

export const getProducts = async (params = {}) => {
  const { data } = await apiClient.get("/products/", { params });
  return extractList(data);
};

export const getProductsPage = async (params = {}) => {
  const { data } = await apiClient.get("/products/", { params });

  if (Array.isArray(data)) {
    return {
      results: data,
      count: data.length,
      next: null,
      previous: null
    };
  }

  return {
    results: data.results || [],
    count: data.count || 0,
    next: data.next || null,
    previous: data.previous || null
  };
};

export const getProductById = async (id) => {
  const { data } = await apiClient.get(`/products/${id}/`);
  return data;
};

export const getSimilarProducts = async (id) => {
  const { data } = await apiClient.get(`/products/${id}/similar/`);
  return extractList(data);
};

// Reviews
export const getProductReviews = async (productId) => {
  const { data } = await apiClient.get(`/products/${productId}/reviews/`);
  return extractList(data);
};

export const createProductReview = async (productId, { rating, comment }) => {
  const { data } = await apiClient.post(`/products/${productId}/reviews/`, {
    rating,
    comment
  });
  return data;
};

// Cart, Payments & Checkout
export const getCart = async () => {
  const { data } = await apiClient.get("/cart/");
  return data;
};

export const addToCart = async (productId, quantity = 1) => {
  const { data } = await apiClient.post("/cart/add/", {
    product_id: productId,
    quantity
  });
  return data;
};

export const removeCartItem = async (itemId) => {
  const { data } = await apiClient.delete(`/cart/remove/${itemId}/`);
  return data;
};

export const createPaymentIntent = async (couponCode = "") => {
  const { data } = await apiClient.post("/payments/create-intent/", {
    coupon_code: couponCode
  });
  return data;
};

export const checkoutCart = async (payload = "") => {
  const body =
    typeof payload === "string" ? { coupon_code: payload } : payload;

  const { data } = await apiClient.post("/checkout/", body);
  return data;
};

// Orders & AI Recommendations
export const getOrders = async () => {
  const { data } = await apiClient.get("/orders/");
  return extractList(data);
};

export const getRecommendations = async () => {
  const { data } = await apiClient.get("/recommendations/");
  return extractList(data);
};
