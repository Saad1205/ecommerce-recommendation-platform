
import apiClient from "./client";


// Catalog

export const getCategories = async () => {

  const { data } = await apiClient.get("/categories/");

  return data;

};


export const getProducts = async () => {

  const { data } = await apiClient.get("/products/");

  return data;

};


export const getProductById = async (id) => {

  const { data } = await apiClient.get(`/products/${id}/`);

  return data;

};


// Cart & Checkout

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


export const checkoutCart = async (couponCode = "") => {

  const { data } = await apiClient.post("/checkout/", {
    coupon_code: couponCode
  });

  return data;

};


// Orders & AI Recommendations

export const getOrders = async () => {

  const { data } = await apiClient.get("/orders/");

  return data;

};


export const getRecommendations = async () => {

  const { data } = await apiClient.get("/recommendations/");

  return data;

};
