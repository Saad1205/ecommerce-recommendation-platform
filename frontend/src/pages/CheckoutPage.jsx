
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { checkoutCart } from "../api/store";
import { useCart } from "../context/cartContext";


const CheckoutPage = () => {

  const { cart, cartCount, loading, clearLocalCart } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);


  useEffect(() => {
    document.title = "Checkout — ShopSmart";
  }, []);


  // Submit the order (with optional coupon code) to Django

  const handleCheckout = async (e) => {

    e.preventDefault();

    setSubmitting(true);
    setError("");

    try {

      const orderData = await checkoutCart(couponCode.trim());
      setPlacedOrder(orderData);
      clearLocalCart();

    } catch (err) {

      const message = err.response?.data?.error;
      setError(message || "Checkout failed. Please check your cart and coupon.");

    } finally {

      setSubmitting(false);

    }

  };


  // Order confirmation screen after a successful purchase

  if (placedOrder) {
    return (
      <section className="checkout-confirmation">

        <span className="stock-badge in-stock">
          Order Confirmed
        </span>


        <h1>Thank you for your order!</h1>

        <p className="catalog-subtitle">
          Order #{placedOrder.id} has been placed successfully.
        </p>


        <div className="confirmation-summary">

          <div className="summary-row">
            <span>Status</span>
            <strong>{placedOrder.status}</strong>
          </div>


          <div className="summary-row summary-total">
            <span>Total Paid</span>
            <span>${Number(placedOrder.total_amount).toFixed(2)}</span>
          </div>

        </div>


        <div className="confirmation-actions">

          <Link to="/orders" className="btn btn-primary">
            View Order History
          </Link>


          <Link to="/products" className="btn btn-outline">
            Continue Shopping
          </Link>

        </div>

      </section>
    );
  }


  if (loading) {
    return (
      <div className="status-box">
        Loading checkout...
      </div>
    );
  }


  const items = cart.items || [];
  const totalPrice = Number(cart.total_price || 0).toFixed(2);


  if (items.length === 0) {
    return (
      <div className="status-box empty-catalog">

        <p>Your cart is empty. Add some products before checking out.</p>

        <Link to="/products" className="btn btn-primary">
          Browse Products
        </Link>

      </div>
    );
  }


  return (

    <section className="cart-page">

      <div className="catalog-header">

        <div>

          <h1>Checkout</h1>

          <p className="catalog-subtitle">
            Apply a coupon code if you have one and confirm your order.
          </p>

        </div>


        <Link to="/cart" className="back-link">
          &larr; Back to Cart
        </Link>

      </div>


      <div className="cart-layout">


        {/* Checkout Form */}

        <form onSubmit={handleCheckout} className="checkout-card">

          <h2>Coupon &amp; Confirmation</h2>


          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}


          <div className="form-group">

            <label htmlFor="coupon-code">
              Coupon Code (Optional)
            </label>

            <input
              id="coupon-code"
              type="text"
              className="form-input"
              placeholder="Enter coupon code (e.g. SAVE10)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            />

          </div>


          <p className="checkout-note">
            Any valid coupon discount is calculated automatically when you place your order.
          </p>


          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            {submitting ? "Placing Order..." : `Place Order ($${totalPrice})`}
          </button>

        </form>


        {/* Order Summary */}

        <aside className="cart-summary">

          <h2>Order Summary ({cartCount})</h2>


          <div className="checkout-items-list">

            {items.map((item) => (

              <div key={item.id} className="summary-row">

                <span>
                  {item.product_name} &times; {item.quantity}
                </span>

                <span>
                  ${Number(item.subtotal).toFixed(2)}
                </span>

              </div>

            ))}

          </div>


          <div className="summary-row summary-total">
            <span>Subtotal</span>
            <span>${totalPrice}</span>
          </div>

        </aside>

      </div>

    </section>

  );

};


export default CheckoutPage;
