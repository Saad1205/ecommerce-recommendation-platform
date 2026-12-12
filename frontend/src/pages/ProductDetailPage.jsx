
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import {
  getProductById,
  getSimilarProducts
} from "../api/store";
import { useAuth } from "../context/authContext";
import { useCart } from "../context/cartContext";
import { useToast } from "../context/toastContext";
import ProductCard from "../components/ProductCard";
import {
  getProductImage,
  getProductRating,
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
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [cartMessage, setCartMessage] = useState("");


  // Loading product details (also logs a VIEW interaction on the backend) and similar products

  useEffect(() => {

    const loadProduct = async () => {

      setLoading(true);
      setError("");
      setCartMessage("");
      setQuantity(1);

      try {

        const productData = await getProductById(id);
        setProduct(productData);

        // Load AI similar products (optional, so ignore if empty/fails)
        try {
          const similarData = await getSimilarProducts(id);
          setSimilarProducts(similarData);
        } catch {
          setSimilarProducts([]);
        }

      } catch {

        setError("Could not load this product. It may not exist.");

      } finally {

        setLoading(false);

      }

    };


    loadProduct();

  }, [id]);


  // Add the selected quantity to the user's cart

  const handleAddToCart = async () => {

    if (!isAuthenticated) {
      showToast("Please log in to add items to your cart.", "info");
      navigate("/login", { state: { from: location } });
      return;
    }

    setAdding(true);
    setCartMessage("");
    setError("");

    try {

      await addItem(product.id, quantity);
      setCartMessage("Added to your cart!");
      showToast(`Added ${quantity} × "${product.name}" to your cart!`, "success");

    } catch (err) {

      const message = err.response?.data?.error;
      setError(message || "Could not add item to cart.");
      showToast(message || "Could not add item to cart.", "error");

    } finally {

      setAdding(false);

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
  const rating = getProductRating(product.id);
  const imageSrc = getProductImage(product);


  return (

    <div className="detail-page fade-up">

      <Link to="/products" className="back-link">
        &larr; Back to Products
      </Link>


      {/* Main Product Card */}

      <section className="detail-card">

        <div className="detail-media">

          <img
            src={imageSrc}
            alt={product.name}
            className="detail-img"
            onError={handleImageError}
          />

        </div>


        <div className="detail-info">

          <span className="hero-badge">
            {product.category_name}
          </span>


          <h1>{product.name}</h1>


          <div className="detail-price-row">

            <span className="detail-price">
              ${formattedPrice}
            </span>


            <span className="product-rating">
              &#9733; {rating}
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


          <p className="detail-description">
            {product.description}
          </p>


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

              <ProductCard
                key={item.id}
                product={item}
              />

            ))}

          </div>

        </section>
      )}

    </div>

  );

};


export default ProductDetailPage;
