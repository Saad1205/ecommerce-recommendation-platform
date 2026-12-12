import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import {
  createProductReview,
  getProductById,
  getProductReviews,
  getSimilarProducts
} from "../api/store";
import { useAuth } from "../context/authContext";
import { useCart } from "../context/cartContext";
import { useToast } from "../context/toastContext";
import ProductCard from "../components/ProductCard";
import {
  CATALOG_PRODUCTS,
  enrichProduct,
  findCatalogProductById,
  handleImageError
} from "../utils/productImages";

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  // Update browser tab title when product loads
  useEffect(() => {
    if (product?.name) {
      document.title = `${product.name} — ShopSmart`;
    } else {
      document.title = "Product Details — ShopSmart";
    }
  }, [product]);

  // Load product details, similar products, and reviews
  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setError("");
      setCartMessage("");
      setReviewError("");
      setQuantity(1);

      try {
        const productData = await getProductById(id);
        const enriched = enrichProduct({
          ...productData,
          isBackendProduct: true
        });
        setProduct(enriched);

        // Fetch similar products and reviews in parallel
        setReviewsLoading(true);
        const [similarRes, reviewsRes] = await Promise.allSettled([
          getSimilarProducts(id),
          getProductReviews(id)
        ]);

        if (similarRes.status === "fulfilled") {
          setSimilarProducts(similarRes.value.map((item) => enrichProduct(item)));
        } else {
          const fallbackSimilar = CATALOG_PRODUCTS.filter(
            (item) =>
              item.category_name === enriched.category_name &&
              String(item.id) !== String(enriched.id)
          ).slice(0, 4);
          setSimilarProducts(fallbackSimilar);
        }

        if (reviewsRes.status === "fulfilled") {
          setReviews(reviewsRes.value);
        } else {
          setReviews([]);
        }
        setReviewsLoading(false);
      } catch {
        // Support showcase catalog items seamlessly if not seeded in backend DB
        const localItem = findCatalogProductById(id);

        if (localItem) {
          setProduct(localItem);
          setReviews([]);
          const fallbackSimilar = CATALOG_PRODUCTS.filter(
            (item) =>
              item.category_name === localItem.category_name &&
              String(item.id) !== String(localItem.id)
          ).slice(0, 4);
          setSimilarProducts(fallbackSimilar);
        } else {
          setProduct(null);
          setError("Could not load this product. It may not exist.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  // Add the selected quantity to the user's cart
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      showToast("Please sign in to add items to your cart.", "info");
      navigate("/login", { state: { from: location } });
      return;
    }

    if (product.isBackendProduct === false) {
      setCartMessage("Added to your cart!");
      showToast("Added to cart", "success");
      return;
    }

    setAdding(true);
    setCartMessage("");
    setError("");

    try {
      await addItem(product.id, quantity);
      setCartMessage("Added to your cart!");
      showToast("Added to cart", "success");
    } catch (err) {
      const message = err.response?.data?.error;
      setError(message || "Could not add item to cart.");
      showToast(message || "Could not add item to cart.", "error");
    } finally {
      setAdding(false);
    }
  };

  // Submit a customer review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast("Please sign in to leave a review.", "info");
      navigate("/login", { state: { from: location } });
      return;
    }

    setSubmittingReview(true);
    setReviewError("");

    try {
      const created = await createProductReview(product.id, {
        rating: Number(reviewRating),
        comment: reviewComment.trim()
      });
      setReviews((prev) => [created, ...prev]);
      setReviewComment("");
      setReviewRating(5);
      showToast("Review submitted! Thank you for your feedback.", "success");

      // Refresh product to update average rating & review count
      try {
        const refreshed = await getProductById(product.id);
        setProduct(enrichProduct({ ...refreshed, isBackendProduct: true }));
      } catch {
        // Keep current product state if refresh fails
      }
    } catch (err) {
      const data = err.response?.data;
      const message =
        data?.error ||
        (Array.isArray(data?.non_field_errors) && data.non_field_errors[0]) ||
        data?.detail ||
        "Could not submit review. You may have already reviewed this product.";
      setReviewError(message);
      showToast(message, "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="detail-card">
        <div className="skeleton-media shimmer" />
        <div className="skeleton-body">
          <div className="skeleton-line skeleton-title shimmer" />
          <div className="skeleton-line skeleton-text shimmer" />
          <div className="skeleton-line skeleton-text short shimmer" />
          <div className="skeleton-btn shimmer" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="status-box empty-catalog">
        <p>{error || "Product not found."}</p>
        <Link to="/products" className="btn btn-primary">
          Back to Products
        </Link>
      </div>
    );
  }

  const inStock = product.stock > 0;
  const formattedPrice = Number(product.price).toFixed(2);
  const hasSale =
    product.originalPrice &&
    Number(product.originalPrice) > Number(product.price);

  return (
    <div className="detail-page fade-up">
      <Link to="/products" className="back-link">
        &larr; Back to Products
      </Link>

      {/* Main Product Card */}
      <section className="detail-card">
        <div className="detail-media">
          <img
            src={product.image_url}
            alt={`${product.name} — ${product.category_name || "ShopSmart product"}`}
            className="detail-img"
            onError={handleImageError}
          />
        </div>

        <div className="detail-info">
          <div className="section-title-group">
            <span className="hero-badge">{product.category_name}</span>

            {product.badge && (
              <span
                className={`floating-promo-badge promo-${product.badge
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`}
              >
                {product.badge}
              </span>
            )}
          </div>

          <h1>{product.name}</h1>

          <div className="detail-price-row">
            <span className="detail-price">${formattedPrice}</span>

            {hasSale && (
              <span className="product-original-price detail-original-price">
                ${Number(product.originalPrice).toFixed(2)}
              </span>
            )}

            <span
              className="product-rating"
              aria-label={`Rated ${product.rating} out of 5 from ${product.reviewCount} reviews`}
            >
              &#9733; {product.rating}{" "}
              <span className="rating-count">({product.reviewCount})</span>
            </span>

            <span
              className={
                inStock
                  ? "stock-badge in-stock"
                  : "stock-badge out-of-stock"
              }
            >
              {inStock ? `${product.stock} in stock` : "Out of stock"}
            </span>
          </div>

          <p className="detail-description">{product.description}</p>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          {cartMessage && (
            <div className="form-success" role="status">
              <span>{cartMessage}</span>{" "}
              <Link to="/cart">View Cart &rarr;</Link>
            </div>
          )}

          {/* Quantity Selector & Add to Cart Button */}
          {inStock && (
            <div className="detail-actions">
              <div className="quantity-box">
                <label htmlFor="product-qty">Qty</label>
                <input
                  id="product-qty"
                  type="number"
                  min={1}
                  max={product.stock}
                  value={quantity}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    if (value >= 1 && value <= product.stock) {
                      setQuantity(value);
                    }
                  }}
                  className="form-input quantity-input"
                />
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAddToCart}
                disabled={adding}
              >
                {adding ? "Adding..." : "Add to Cart"}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Customer Reviews Section (for backend-backed products) */}
      {product.isBackendProduct !== false && (
        <section className="home-section reviews-section">
          <div className="section-header">
            <div className="section-title-group">
              <h2>Customer Reviews</h2>
              <span className="catalog-count">
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </span>
            </div>
          </div>

          <div className="reviews-layout">
            {/* Write a Review Form */}
            <div className="review-form-card">
              <h3>Write a Review</h3>
              {isAuthenticated ? (
                <form onSubmit={handleReviewSubmit} className="auth-form">
                  {reviewError && (
                    <div className="form-error" role="alert">
                      {reviewError}
                    </div>
                  )}

                  <div className="form-group">
                    <label htmlFor="review-rating">Rating</label>
                    <select
                      id="review-rating"
                      className="form-input"
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                    >
                      <option value={5}>5 Stars — Excellent</option>
                      <option value={4}>4 Stars — Very Good</option>
                      <option value={3}>3 Stars — Average</option>
                      <option value={2}>2 Stars — Fair</option>
                      <option value={1}>1 Star — Poor</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="review-comment">Comment (Optional)</label>
                    <textarea
                      id="review-comment"
                      className="form-input review-textarea"
                      rows={3}
                      placeholder="Share your experience with this product..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-full"
                    disabled={submittingReview}
                  >
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              ) : (
                <p className="checkout-note">
                  <Link to="/login" state={{ from: location }}>
                    Sign in
                  </Link>{" "}
                  to rate and review this product.
                </p>
              )}
            </div>

            {/* Existing Reviews List */}
            <div className="reviews-list">
              {reviewsLoading ? (
                <div className="status-box">Loading reviews...</div>
              ) : reviews.length === 0 ? (
                <div className="status-box empty-catalog">
                  <p>No reviews yet. Be the first to review this product!</p>
                </div>
              ) : (
                reviews.map((rev) => (
                  <article key={rev.id} className="review-card">
                    <div className="review-card-header">
                      <strong>{rev.username}</strong>
                      <span className="product-rating">
                        {"\u2605".repeat(rev.rating)}
                        {"\u2606".repeat(5 - rev.rating)}
                      </span>
                    </div>
                    {rev.comment && (
                      <p className="review-comment">{rev.comment}</p>
                    )}
                    <span className="order-date">
                      {new Date(rev.created_at).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric"
                      })}
                    </span>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>
      )}

      {/* AI Similar Products Section */}
      {similarProducts.length > 0 && (
        <section className="home-section">
          <div className="section-header">
            <div className="section-title-group">
              <h2>Similar Products</h2>
              <span className="hero-badge">&#10024; AI Matched</span>
            </div>
          </div>

          <div className="product-grid">
            {similarProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailPage;
