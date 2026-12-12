
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import {
  getProductById,
  getSimilarProducts
} from "../api/store";
import { useAuth } from "../context/authContext";
import { useCart } from "../context/cartContext";
import ProductCard from "../components/ProductCard";


const ProductDetailPage = () => {

  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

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
      navigate("/login", { state: { from: location } });
      return;
    }

    setAdding(true);
    setCartMessage("");
    setError("");

    try {

      await addItem(product.id, quantity);
      setCartMessage("Added to your cart!");

    } catch (err) {

      const message = err.response?.data?.error;
      setError(message || "Could not add item to cart.");

    } finally {

      setAdding(false);

    }

  };


  if (loading) {
    return (
      <div className="status-box">
        Loading product details...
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


  return (

    <div className="detail-page">

      <Link to="/products" className="back-link">
        &larr; Back to Products
      </Link>


      {/* Main Product Card */}

      <section className="detail-card">

        <div className="detail-media">

          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="detail-img"
            />
          ) : (
            <div className="product-card-placeholder">
              No Image
            </div>
          )}

        </div>


        <div className="detail-info">

          <span className="product-card-category">
            {product.category_name}
          </span>


          <h1>{product.name}</h1>


          <div className="detail-price-row">

            <span className="detail-price">
              ${formattedPrice}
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
            <h2>Similar Products</h2>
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
