
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getCategories, getProducts } from "../api/store";
import { useAuth } from "../context/authContext";
import ProductCard from "../components/ProductCard";
import RecommendationsSection from "../components/RecommendationsSection";


const HomePage = () => {

  const { isAuthenticated } = useAuth();

  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // Load categories and featured products when the page opens

  useEffect(() => {

    const loadHomeData = async () => {

      setLoading(true);
      setError("");

      try {

        const [categoryData, productData] = await Promise.all([
          getCategories(),
          getProducts()
        ]);

        setCategories(categoryData);
        setFeaturedProducts(productData.slice(0, 4));

      } catch {

        setError("Could not load store data. Make sure the backend server is running.");

      } finally {

        setLoading(false);

      }

    };


    loadHomeData();

  }, []);


  return (

    <div className="home-page">


      {/* Hero Section */}

      <section className="hero">

        <div className="hero-content">

          <span className="hero-badge">
            AI-Powered Shopping
          </span>


          <h1>
            Discover Products Tailored to Your Taste
          </h1>


          <p>
            Browse our curated catalog and get smart cosine-similarity
            recommendations based on what you view, cart, and purchase.
          </p>


          <div className="hero-actions">

            <Link to="/products" className="btn btn-primary">
              Browse Products
            </Link>


            {isAuthenticated ? (
              <Link to="/orders" className="btn btn-outline">
                My Orders
              </Link>
            ) : (
              <Link to="/register" className="btn btn-outline">
                Create Free Account
              </Link>
            )}

          </div>

        </div>

      </section>


      {/* Personalized AI Recommendations */}

      <RecommendationsSection title="Recommended for You" />


      {/* Error State */}

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}


      {/* Loading State */}

      {loading ? (
        <div className="status-box">
          Loading categories and featured products...
        </div>
      ) : (
        <>


          {/* Categories Showcase */}

          <section className="home-section">

            <div className="section-header">

              <h2>Shop by Category</h2>

              <Link to="/products" className="section-link">
                View all &rarr;
              </Link>

            </div>


            {categories.length === 0 ? (
              <div className="status-box">
                No categories available yet.
              </div>
            ) : (
              <div className="category-grid">

                {categories.map((category) => (

                  <Link
                    key={category.id}
                    to={`/products?category=${category.id}`}
                    className="category-card"
                  >

                    <h3>{category.name}</h3>

                    <span>Explore &rarr;</span>

                  </Link>

                ))}

              </div>
            )}

          </section>


          {/* Featured Products */}

          <section className="home-section">

            <div className="section-header">

              <h2>Featured Products</h2>

              <Link to="/products" className="section-link">
                See full catalog &rarr;
              </Link>

            </div>


            {featuredProducts.length === 0 ? (
              <div className="status-box">
                No products available yet.
              </div>
            ) : (
              <div className="product-grid">

                {featuredProducts.map((product) => (

                  <ProductCard
                    key={product.id}
                    product={product}
                  />

                ))}

              </div>
            )}

          </section>

        </>
      )}

    </div>

  );

};


export default HomePage;
