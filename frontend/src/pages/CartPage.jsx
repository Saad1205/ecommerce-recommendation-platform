
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useCart } from "../context/cartContext";
import { useToast } from "../context/toastContext";
import RecommendationsSection from "../components/RecommendationsSection";


const CartPage = () => {

  const { cart, cartCount, loading, removeItem } = useCart();
  const { showToast } = useToast();

  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");


  useEffect(() => {
    document.title = "Cart — ShopSmart";
  }, []);


  const handleRemove = async (itemId) => {

    setRemovingId(itemId);
    setError("");

    try {

      await removeItem(itemId);
      showToast("Item removed from cart.", "info");

    } catch {

      const msg = "Could not remove item from your cart. Please try again.";
      setError(msg);
      showToast(msg, "error");

    } finally {

      setRemovingId(null);

    }

  };


  if (loading) {
    return (
      <div className="status-box">
        Loading your cart...
      </div>
    );
  }


  const items = cart.items || [];
  const totalPrice = Number(cart.total_price || 0).toFixed(2);


  return (

    <section className="cart-page">

      <div className="catalog-header">

        <div>

          <h1>Your Shopping Cart</h1>

          <p className="catalog-subtitle">
            Review your items before proceeding to checkout.
          </p>

        </div>


        <span className="catalog-count">
          {cartCount} {cartCount === 1 ? "item" : "items"}
        </span>

      </div>


      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}


      {items.length === 0 ? (
        <div className="status-box empty-catalog">

          <p>Your cart is currently empty.</p>

          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>

        </div>
      ) : (
        <div className="cart-layout">


          {/* Cart Items List */}

          <div className="cart-items">

            {items.map((item) => (

              <article key={item.id} className="cart-item">

                <div className="cart-item-info">

                  <h3>

                    <Link to={`/products/${item.product}`}>
                      {item.product_name}
                    </Link>

                  </h3>

                  <p className="cart-item-meta">
                    ${Number(item.product_price).toFixed(2)} &times; {item.quantity}
                  </p>

                </div>


                <div className="cart-item-actions">

                  <span className="cart-item-subtotal">
                    ${Number(item.subtotal).toFixed(2)}
                  </span>


                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleRemove(item.id)}
                    disabled={removingId === item.id}
                  >
                    {removingId === item.id ? "Removing..." : "Remove"}
                  </button>

                </div>

              </article>

            ))}

          </div>


          {/* Order Summary Card */}

          <aside className="cart-summary">

            <h2>Order Summary</h2>


            <div className="summary-row">
              <span>Items ({cartCount})</span>
              <span>${totalPrice}</span>
            </div>


            <div className="summary-row summary-total">
              <span>Total</span>
              <span>${totalPrice}</span>
            </div>


            <Link to="/checkout" className="btn btn-primary btn-full">
              Proceed to Checkout
            </Link>


            <Link to="/products" className="btn btn-outline btn-full">
              Continue Shopping
            </Link>

          </aside>

        </div>
      )}


      {/* Personalized AI Recommendations */}

      <RecommendationsSection title="You Might Also Like" />

    </section>

  );

};


export default CartPage;
