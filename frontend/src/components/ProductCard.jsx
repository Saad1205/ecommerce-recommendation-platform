
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/authContext";
import { useCart } from "../context/cartContext";
import { useToast } from "../context/toastContext";
import {
  getProductImage,
  getProductRating,
  handleImageError
} from "../utils/productImages";


const ProductCard = ({ product }) => {

  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const navigate = useNavigate();
  const location = useLocation();

  const [adding, setAdding] = useState(false);

  const formattedPrice = Number(product.price).toFixed(2);
  const inStock = product.stock > 0;
  const rating = getProductRating(product.id);
  const imageSrc = getProductImage(product);


  // Quick-add 1 item directly to the cart with toast feedback

  const handleQuickAdd = async () => {

    if (!isAuthenticated) {
      showToast("Please log in to add items to your cart.", "info");
      navigate("/login", { state: { from: location } });
      return;
    }

    setAdding(true);

    try {

      await addItem(product.id, 1);
      showToast(`Added "${product.name}" to your cart!`, "success");

    } catch (err) {

      const message = err.response?.data?.error;
      showToast(message || "Could not add item to cart.", "error");

    } finally {

      setAdding(false);

    }

  };


  return (

    <article className="product-card fade-up">


      {/* Product Image with Floating Badges */}

      <Link to={`/products/${product.id}`} className="product-card-media">

        <img
          src={imageSrc}
          alt={product.name}
          className="product-card-img"
          loading="lazy"
          onError={handleImageError}
        />


        <span className="floating-category-badge">
          {product.category_name || "Featured"}
        </span>


        <span
          className={
            inStock
              ? "floating-stock-pill in-stock"
              : "floating-stock-pill out-of-stock"
          }
        >
          <span className="stock-dot" />
          {inStock ? "In Stock" : "Out of Stock"}
        </span>

      </Link>


      {/* Product Details */}

      <div className="product-card-body">

        <h3 className="product-card-title">

          <Link to={`/products/${product.id}`}>
            {product.name}
          </Link>

        </h3>


        <p className="product-card-desc">
          {product.description}
        </p>


        <div className="product-card-footer">

          <span className="product-card-price">
            ${formattedPrice}
          </span>


          <span className="product-rating" aria-label={`Rated ${rating} out of 5`}>
            &#9733; {rating}
          </span>

        </div>


        {/* Split Action Row: View Details + Quick Add to Cart */}

        <div className="product-card-actions">

          <Link
            to={`/products/${product.id}`}
            className="btn btn-primary product-detail-btn"
          >
            View Details
          </Link>


          <button
            type="button"
            className="btn btn-icon-cart"
            onClick={handleQuickAdd}
            disabled={!inStock || adding}
            title={inStock ? "Quick add to cart" : "Out of stock"}
            aria-label={`Add ${product.name} to cart`}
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
