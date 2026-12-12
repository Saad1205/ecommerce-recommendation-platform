
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getCategories, getProductsPage } from "../api/store";
import { useAuth } from "../context/authContext";
import ProductCard from "../components/ProductCard";
import RecommendationsSection from "../components/RecommendationsSection";
import SkeletonCard from "../components/SkeletonCard";
import {
  getProductImage,
  handleImageError
} from "../utils/productImages";


// Default preview cards shown in the Hero showcase while live data loads

const HERO_FALLBACK_PREVIEWS = [
  {
    id: "preview-1",
    name: "Wireless Noise-Cancelling Headphones",
    category_name: "Electronics",
    price: "199.99"
  },
  {
    id: "preview-2",
    name: "Mechanical Gaming Keyboard",
    category_name: "Electronics",
    price: "129.50"
  },
  {
    id: "preview-3",
    name: "LED Desk Lamp",
    category_name: "Home Office",
    price: "45.00"
  }
];


const HomePage = () => {

  const { isAuthenticated } = useAuth();

  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);


  // Load categories and featured products using the same API routes as ProductsPage

  useEffect(() => {

    const loadHomeData = async () => {

      setLoading(true);
      setError("");

      try {

        const [categoryData, productPage] = await Promise.all([
          getCategories(),
          getProductsPage({ page: 1 })
        ]);

        setCategories(categoryData);
        setFeaturedProducts(productPage.results.slice(0, 4));

      } catch (err) {

        if (err.response?.status === 429) {
          setError("You are browsing fast! Please wait a moment or log in for higher limits.");
        } else {
          setError("Unable to reach the store server right now.");
        }

      } finally {

        setLoading(false);

      }

    };


    loadHomeData();

  }, [retryCount]);


  const heroShowcaseItems =
    featuredProducts.length >= 3
      ? featuredProducts.slice(0, 3)
      : HERO_FALLBACK_PREVIEWS;


  return (

    <div className="home-page">


      {/* 2-Column Mesh-Gradient Hero Section */}

      <section className="hero fade-up">

        <div className="hero-grid">


          {/* Left Column */}

          <div className="hero-content">

            <span className="hero-badge">
              &#10024; AI-Powered Shopping
            </span>


            <h1>
              Discover Products Tailored to Your Taste
            </h1>


            <p>
              Smart AI recommendations tailored to your style and browsing habits.
              Explore curated tech and workspace essentials built for everyday flow.
            </p>


            <div className="hero-actions">

              <Link to="/products" className="btn btn-primary">
                Explore Catalog
              </Link>


              {isAuthenticated ? (
                <a href="#ai-picks" className="btn btn-indigo-soft">
                  &#10024; Get AI Picks
                </a>
              ) : (
                <Link to="/register" className="btn btn-indigo-soft">
                  &#10024; Get AI Picks
                </Link>
              )}

            </div>

          </div>


          {/* Right Column: Floating Mini Product Showcase */}

          <div className="hero-showcase" aria-label="Featured product highlights">

            <span className="ai-match-badge">
              &#10024; AI Match: 98%
            </span>


            <div className="hero-preview-stack">

              {heroShowcaseItems.map((item, index) => (

                <Link
                  key={item.id}
                  to={
                    typeof item.id === "number"
                      ? `/products/${item.id}`
                      : "/products"
                  }
                  className={`hero-mini-card float-card-${index + 1}`}
                >

                  <img
                    src={getProductImage(item)}
                    alt={item.name}
                    className="hero-mini-img"
                    onError={handleImageError}
                  />


                  <div className="hero-mini-info">

                    <span className="hero-mini-cat">
                      {item.category_name}
                    </span>

                    <strong className="hero-mini-name">
                      {item.name}
                    </strong>

                    <span className="hero-mini-price">
                      ${Number(item.price).toFixed(2)}
                    </span>

                  </div>

                </Link>

              ))}

            </div>

          </div>

        </div>

      </section>


      {/* Personalized AI Recommendations */}

      <RecommendationsSection title="Recommended for You" />


      {/* Sleek Retry Banner if Backend Unreachable */}

      {error && (
        <div className="retry-banner fade-up" role="alert">

          <div>
            <strong>Connection hiccup</strong>
            <p>{error}</p>
          </div>


          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setRetryCount((prev) => prev + 1)}
          >
            Retry Connection
          </button>

        </div>
      )}


      {/* Loading Skeletons or Live Store Sections */}

      {loading ? (
        <section className="home-section">

          <div className="section-header">
            <h2>Featured Products</h2>
          </div>

          <div className="product-grid">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>

        </section>
      ) : (
        <>


          {/* Categories Showcase */}

          {categories.length > 0 && (
            <section className="home-section fade-up">

              <div className="section-header">

                <h2>Shop by Category</h2>

                <Link to="/products" className="section-link">
                  View all &rarr;
                </Link>

              </div>


              <div className="category-grid">

                {categories.map((category) => (

                  <Link
                    key={category.id}
                    to={`/products?category=${category.id}`}
                    className="category-card"
                  >

                    <h3>{category.name}</h3>

                    <span>Explore collection &rarr;</span>

                  </Link>

                ))}

              </div>

            </section>
          )}


          {/* Featured Products */}

          {featuredProducts.length > 0 && (
            <section className="home-section fade-up">

              <div className="section-header">

                <h2>Featured Products</h2>

                <Link to="/products" className="section-link">
                  See full catalog &rarr;
                </Link>

              </div>


              <div className="product-grid">

                {featuredProducts.map((product) => (

                  <ProductCard
                    key={product.id}
                    product={product}
                  />

                ))}

              </div>

            </section>
          )}

        </>
      )}

    </div>

  );

};


export default HomePage;
