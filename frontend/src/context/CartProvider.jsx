
import { useEffect, useState } from "react";

import {
  addToCart,
  getCart,
  removeCartItem
} from "../api/store";
import { useAuth } from "./authContext";
import { CartContext } from "./cartContext";


const EMPTY_CART = {
  items: [],
  total_price: 0
};


export const CartProvider = ({ children }) => {

  const { isAuthenticated } = useAuth();

  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);


  // Load the cart from Django whenever the user logs in

  useEffect(() => {

    if (!isAuthenticated) {
      return;
    }

    const loadCart = async () => {

      setLoading(true);

      try {

        const data = await getCart();
        setCart(data);

      } catch {

        setCart(EMPTY_CART);

      } finally {

        setLoading(false);

      }

    };


    loadCart();

  }, [isAuthenticated]);


  // Reload the cart on demand

  const refreshCart = async () => {

    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return;
    }

    setLoading(true);

    try {

      const data = await getCart();
      setCart(data);

    } catch {

      setCart(EMPTY_CART);

    } finally {

      setLoading(false);

    }

  };


  // Add a product and update the cart state with the backend response

  const addItem = async (productId, quantity = 1) => {

    const updatedCart = await addToCart(productId, quantity);
    setCart(updatedCart);

    return updatedCart;

  };


  // Remove a cart item by its CartItem id

  const removeItem = async (itemId) => {

    const updatedCart = await removeCartItem(itemId);
    setCart(updatedCart);

    return updatedCart;

  };


  // Reset cart state locally (used right after a successful checkout)

  const clearLocalCart = () => {

    setCart(EMPTY_CART);

  };


  // Always show an empty cart when logged out

  const activeCart = isAuthenticated ? cart : EMPTY_CART;


  // Total number of units currently in the cart (shown in Navbar badge)

  const cartCount = (activeCart.items || []).reduce(
    (sum, item) => sum + item.quantity,
    0
  );


  const value = {
    cart: activeCart,
    cartCount,
    loading,
    refreshCart,
    addItem,
    removeItem,
    clearLocalCart
  };


  return (

    <CartContext.Provider value={value}>

      {children}

    </CartContext.Provider>

  );

};
