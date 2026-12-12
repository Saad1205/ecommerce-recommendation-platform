import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { checkoutCart, createPaymentIntent } from "../api/store";
import { useCart } from "../context/cartContext";
import { useToast } from "../context/toastContext";

const CheckoutPage = () => {
  const { cart, cartCount, loading, clearLocalCart } = useCart();
  const { showToast } = useToast();

  const [shipping, setShipping] = useState({
    shipping_full_name: "",
    shipping_address: "",
    shipping_city: "",
    shipping_postal_code: "",
    shipping_country: ""
  });
  const [couponCode, setCouponCode] = useState("");
  const [paymentIntent, setPaymentIntent] = useState(null);
  const [preparingPayment, setPreparingPayment] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    document.title = "Checkout — ShopSmart";
  }, []);

  const handleShippingChange = (e) => {
    const { name, value } = e.target;
    setShipping((prev) => ({ ...prev, [name]: value }));
  };

  // Initialize or refresh Stripe / Test-Mode PaymentIntent (also validates coupon)
  const handlePreparePayment = async () => {
    setPreparingPayment(true);
    setError("");

    try {
      const intent = await createPaymentIntent(couponCode.trim());
      setPaymentIntent(intent);
      if (intent.coupon_code) {
        showToast(
          `Coupon ${intent.coupon_code} applied (${intent.discount_percent}% off)!`,
          "success"
        );
      } else {
        showToast("Payment session ready.", "info");
      }
      return intent;
    } catch (err) {
      const message =
        err.response?.data?.error ||
        "Could not validate coupon or initialize payment.";
      setError(message);
      showToast(message, "error");
      return null;
    } finally {
      setPreparingPayment(false);
    }
  };

  // Submit shipping details, payment intent, and optional coupon to Django
  const handleCheckout = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      let activeIntent = paymentIntent;

      // Ensure a payment intent exists and reflects the current coupon
      const trimmedCoupon = couponCode.trim();
      const intentCoupon = activeIntent?.coupon_code || "";
      if (
        !activeIntent ||
        trimmedCoupon.toLowerCase() !== intentCoupon.toLowerCase()
      ) {
        activeIntent = await createPaymentIntent(trimmedCoupon);
        setPaymentIntent(activeIntent);
      }

      const orderData = await checkoutCart({
        coupon_code: trimmedCoupon,
        ...shipping,
        payment_intent_id: activeIntent.payment_intent_id,
        payment_method: "card"
      });

      setPlacedOrder(orderData);
      clearLocalCart();
      showToast(`Order #${orderData.id} placed successfully!`, "success");
    } catch (err) {
      const message =
        err.response?.data?.error ||
        "Checkout failed. Please check your details and try again.";
      setError(message);
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Order confirmation screen after a successful purchase
  if (placedOrder) {
    const hasShipping = Boolean(
      placedOrder.shipping_full_name || placedOrder.shipping_address
    );

    return (
      <section className="checkout-confirmation fade-up">
        <span className="stock-badge in-stock">Order Confirmed</span>

        <h1>Thank you for your order!</h1>

        <p className="catalog-subtitle">
          Order #{placedOrder.id} has been placed successfully.
        </p>

        <div className="confirmation-summary">
          <div className="summary-row">
            <span>Order Status</span>
            <strong>{placedOrder.status}</strong>
          </div>

          <div className="summary-row">
            <span>Payment Status</span>
            <strong>
              {placedOrder.payment_status === "SIMULATED"
                ? "Paid (Test Mode)"
                : placedOrder.payment_status}
            </strong>
          </div>

          {placedOrder.coupon_code && (
            <div className="summary-row">
              <span>Coupon Applied</span>
              <strong>{placedOrder.coupon_code}</strong>
            </div>
          )}

          {hasShipping && (
            <div className="summary-row confirmation-address-row">
              <span>Shipping To</span>
              <div className="confirmation-address">
                <strong>{placedOrder.shipping_full_name}</strong>
                <span>{placedOrder.shipping_address}</span>
                <span>
                  {[
                    placedOrder.shipping_city,
                    placedOrder.shipping_postal_code,
                    placedOrder.shipping_country
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
            </div>
          )}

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
    return <div className="status-box">Loading checkout...</div>;
  }

  const items = cart.items || [];
  const subtotal = Number(cart.total_price || 0);
  const displayTotal = paymentIntent
    ? Number(paymentIntent.amount).toFixed(2)
    : subtotal.toFixed(2);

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
    <section className="cart-page fade-up">
      <div className="catalog-header">
        <div>
          <h1>Checkout</h1>
          <p className="catalog-subtitle">
            Enter your shipping details, apply a coupon, and complete payment.
          </p>
        </div>

        <Link to="/cart" className="back-link">
          &larr; Back to Cart
        </Link>
      </div>

      <div className="cart-layout">
        {/* Checkout Form */}
        <form onSubmit={handleCheckout} className="checkout-card">
          <h2>Shipping Details</h2>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="shipping-full-name">Full Name</label>
            <input
              id="shipping-full-name"
              name="shipping_full_name"
              type="text"
              className="form-input"
              placeholder="Jane Doe"
              value={shipping.shipping_full_name}
              onChange={handleShippingChange}
              autoComplete="name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="shipping-address">Street Address</label>
            <input
              id="shipping-address"
              name="shipping_address"
              type="text"
              className="form-input"
              placeholder="123 Market St, Apt 4B"
              value={shipping.shipping_address}
              onChange={handleShippingChange}
              autoComplete="street-address"
              required
            />
          </div>

          <div className="checkout-form-grid">
            <div className="form-group">
              <label htmlFor="shipping-city">City</label>
              <input
                id="shipping-city"
                name="shipping_city"
                type="text"
                className="form-input"
                placeholder="San Francisco"
                value={shipping.shipping_city}
                onChange={handleShippingChange}
                autoComplete="address-level2"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="shipping-postal">Postal Code</label>
              <input
                id="shipping-postal"
                name="shipping_postal_code"
                type="text"
                className="form-input"
                placeholder="94105"
                value={shipping.shipping_postal_code}
                onChange={handleShippingChange}
                autoComplete="postal-code"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="shipping-country">Country</label>
            <input
              id="shipping-country"
              name="shipping_country"
              type="text"
              className="form-input"
              placeholder="United States"
              value={shipping.shipping_country}
              onChange={handleShippingChange}
              autoComplete="country-name"
              required
            />
          </div>

          <hr className="checkout-divider" />

          <h2>Coupon &amp; Payment</h2>

          <div className="form-group">
            <label htmlFor="coupon-code">Coupon Code (Optional)</label>
            <div className="coupon-input-row">
              <input
                id="coupon-code"
                type="text"
                className="form-input"
                placeholder="Enter coupon code (e.g. WELCOME15)"
                value={couponCode}
                onChange={(e) => {
                  setCouponCode(e.target.value);
                  setPaymentIntent(null);
                }}
              />
              <button
                type="button"
                className="btn btn-outline"
                onClick={handlePreparePayment}
                disabled={preparingPayment}
              >
                {preparingPayment ? "Applying..." : "Apply"}
              </button>
            </div>
          </div>

          <div className="payment-box">
            <div className="payment-box-header">
              <strong>
                {paymentIntent?.mode === "stripe"
                  ? "Stripe Test Mode"
                  : "Test Mode Payment"}
              </strong>
              <span className="payment-badge">
                {paymentIntent?.mode === "stripe"
                  ? "Stripe Connected"
                  : "Simulated Card"}
              </span>
            </div>
            <p className="checkout-note">
              {paymentIntent?.mode === "stripe"
                ? `Stripe PaymentIntent (${paymentIntent.payment_intent_id}) initialized in Test Mode.`
                : "Stripe Test Card (•••• 4242) is automatically used in test mode. Set STRIPE_SECRET_KEY on the backend to create live Stripe Test PaymentIntents."}
            </p>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting || preparingPayment}
          >
            {submitting
              ? "Processing Payment..."
              : `Pay & Place Order ($${displayTotal})`}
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
                <span>${Number(item.subtotal).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>

          {paymentIntent?.discount_percent > 0 && (
            <div className="summary-row discount-row">
              <span>
                Discount ({paymentIntent.coupon_code} &minus;
                {paymentIntent.discount_percent}%)
              </span>
              <span>
                &minus;${(subtotal - Number(paymentIntent.amount)).toFixed(2)}
              </span>
            </div>
          )}

          <div className="summary-row summary-total">
            <span>Total</span>
            <span>${displayTotal}</span>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default CheckoutPage;
