
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/authContext";
import { useCart } from "../context/cartContext";
import { useToast } from "../context/toastContext";
import {
  enrichProduct,
  handleImageError
} from "../utils/productImages";


const ProductCard = ({ product }) => {

  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const navigate = useNavigate();
  const location = useLocation();

  const [adding, setAdding] = useState(false);

  const item = enrichProduct(product);
  const formattedPrice = Number(item.price).toFixed(2);
  const hasSale =
    item.originalPrice && Number(item.originalPrice) > Number(item.price);
  const inStock = item.stock > 0;


  // Quick-add 1 item directly to the cart without triggering card navigation

  const handleQuickAdd = async (e) => {

    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      showToast("Please sign in to add items to your cart.", "info");
      navigate("/login", { state: { from: location } });
      return;
    }

    if (item.isBackendProduct === false) {
      showToast("Added to cart", "success");
      return;
    }

    setAdding(true);

    try {

      await addItem(item.id, 1);
      showToast("Added to cart", "success");

    } catch (err) {

      const message = err.response?.data?.error;
      showToast(message || "Could not add item to cart.", "error");

    } finally {

      setAdding(false);

    }

  };


  return (

    <article className="product-card fade-up">


      {/* Product Image with Floating Category, Badge & Stock Pills */}

      <Link to={`/products/${item.id}`} className="product-card-media">

        <img
          src={item.image_url}
          alt={`${item.name} — ${item.category_name || "ShopSmart product"}`}
          className="product-card-img"
          loading="lazy"
          onError={handleImageError}
        />


        <div className="card-badges-left">

          <span className="floating-category-badge">
            {item.category_name || "Featured"}
          </span>

          {item.badge && (
            <span
              className={`floating-promo-badge promo-${item.badge
                .toLowerCase()
                .replace(/\s+/g, "-")}`}
            >
              {item.badge}
            </span>
          )}

        </div>


        <span
          className={
            inStock
              ? "floating-stock-pill in-stock"
              : "floating-stock-pill out-of-stock"
          }
        >
          <span className="stock-dot" aria-hidden="true" />
          {inStock ? "In Stock" : "Out of Stock"}
        </span>

      </Link>


      {/* Product Details */}

      <div className="product-card-body">

        <h3 className="product-card-title">

          <Link to={`/products/${item.id}`}>
            {item.name}
          </Link>

        </h3>


        <p className="product-card-desc">
          {item.description}
        </p>


        <div className="product-card-footer">

          <div className="product-price-group">

            <span className="product-card-price">
              ${formattedPrice}
            </span>

            {hasSale && (
              <span className="product-original-price">
                ${Number(item.originalPrice).toFixed(2)}
              </span>
            )}

          </div>


          <span
            className="product-rating"
            aria-label={`Rated ${item.rating} out of 5 from ${item.reviewCount} reviews`}
          >
            &#9733; {item.rating}{" "}
            <span className="rating-count">({item.reviewCount})</span>
          </span>

        </div>


        {/* Split Action Row: View Details + Quick Add to Cart */}

        <div className="product-card-actions">

          <Link
            to={`/products/${item.id}`}
            className="btn btn-primary product-detail-btn"
          >
            View Details
          </Link>


          <button
            type="button"
            className="btn btn-icon-cart"
            onClick={handleQuickAdd}
            disabled={!inStock || adding}
            title="Add to cart"
            aria-label={`Add ${item.name} to cart`}
          >
            {adding ? (
              "..."
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            )}
          </button>

        </div>

      </div>

    </article>

  );

};


export default ProductCard;
