
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getCategories, getProductsPage } from "../api/store";
import { useAuth } from "../context/authContext";
import ProductCard from "../components/ProductCard";
import RecommendationsSection from "../components/RecommendationsSection";
import SkeletonCard from "../components/SkeletonCard";
import {
  CATALOG_PRODUCTS,
  DEFAULT_CATEGORIES,
  computeAiMatchScore,
  getProductImage,
  handleImageError,
  mergeWithCatalog
} from "../utils/productImages";


const HomePage = () => {

  const { user, isAuthenticated } = useAuth();

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);


  // Update browser tab title

  useEffect(() => {
    document.title = "ShopSmart — AI-Powered Tech & Workspace Store";
  }, []);


  // Load categories and featured products from the same working API routes as ProductsPage

  useEffect(() => {

    const loadHomeData = async () => {

      setLoading(true);

      try {

        const [categoryData, productPage] = await Promise.all([
          getCategories(),
          getProductsPage({ page: 1 })
        ]);

        if (categoryData.length > 0) {
          setCategories(categoryData);
        }

        const merged = mergeWithCatalog(productPage.results);
        setFeaturedProducts(merged.slice(0, 4));

      } catch {

        // Fall back gracefully to curated catalog items without showing a jarring error banner
        setCategories(DEFAULT_CATEGORIES);
        setFeaturedProducts(CATALOG_PRODUCTS.slice(0, 4));

      } finally {

        setLoading(false);

      }

    };


    loadHomeData();

  }, []);


  const heroShowcaseItems =
    featuredProducts.length >= 3
      ? featuredProducts.slice(0, 3)
      : CATALOG_PRODUCTS.slice(0, 3);

  const aiMatchScore = computeAiMatchScore(user, featuredProducts);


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


          {/* Right Column: Aligned 72x72 Floating Mini Product Showcase */}

          <div className="hero-showcase" aria-label="Featured product highlights">

            <span className="ai-match-badge">
              {aiMatchScore
                ? `\u2728 AI Match: ${aiMatchScore}%`
                : "Featured Picks"}
            </span>


            <div className="hero-preview-stack">

              {heroShowcaseItems.map((item, index) => (

                <Link
                  key={item.id}
                  to={`/products/${item.id}`}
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


      {/* 1. Shop by Category */}

      <section className="home-section fade-up" aria-labelledby="home-categories-heading">

        <div className="section-header">

          <h2 id="home-categories-heading">Shop by Category</h2>

          <Link to="/products" className="section-link">
            View all &rarr;
          </Link>

        </div>


        <div className="category-grid">

          {categories.map((category) => (

            <Link
              key={category.id}
              to={`/products?category=${encodeURIComponent(category.name)}`}
              className="category-card"
            >

              <h3>{category.name}</h3>

              <span>Explore collection &rarr;</span>

            </Link>

          ))}

        </div>

      </section>


      {/* 2. Featured Products */}

      <section className="home-section fade-up" aria-labelledby="home-featured-heading">

        <div className="section-header">

          <div className="section-title-group">

            <h2 id="home-featured-heading">Featured Products</h2>

            {!isAuthenticated && (
              <Link to="/login" className="inline-signin-link">
                Sign in for personalized picks &rarr;
              </Link>
            )}

          </div>


          <Link to="/products" className="section-link">
            See full catalog &rarr;
          </Link>

        </div>


        {loading ? (
          <div className="product-grid">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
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


      {/* Personalized AI Picks (rendered only when signed in, no redundant guest CTA banner) */}

      {isAuthenticated && (
        <RecommendationsSection title="Recommended for You" />
      )}


      {/* 3. Why ShopSmart */}

      <section
        id="why-shopsmart"
        className="home-section fade-up"
        aria-labelledby="why-shopsmart-heading"
      >

        <div className="section-header">
          <h2 id="why-shopsmart-heading">Why ShopSmart</h2>
        </div>


        <div className="value-props-grid">

          <article className="value-prop-card">

            <div className="value-prop-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </div>

            <h3>Fast Shipping</h3>

            <p>
              Same-day dispatch on in-stock essentials with real-time order tracking.
            </p>

          </article>


          <article className="value-prop-card">

            <div className="value-prop-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <polyline points="9 12 11 14 15 10" />
              </svg>
            </div>

            <h3>Secure Checkout</h3>

            <p>
              Protected JWT sessions, instant coupon discounts, and verified order receipts.
            </p>

          </article>


          <article className="value-prop-card">

            <div className="value-prop-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>

            <h3>Smart Recommendations</h3>

            <p>
              Personalized product suggestions that adapt as you browse, cart, and shop.
            </p>

          </article>

        </div>

      </section>

    </div>

  );

};


export default HomePage;
