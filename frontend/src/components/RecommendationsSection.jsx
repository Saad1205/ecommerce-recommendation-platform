
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getRecommendations } from "../api/store";
import { useAuth } from "../context/authContext";
import ProductCard from "./ProductCard";
import SkeletonCard from "./SkeletonCard";


const RecommendationsSection = ({ title = "Recommended for You" }) => {

  const { isAuthenticated } = useAuth();

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);


  // Load personalized AI recommendations when the user is logged in

  useEffect(() => {

    if (!isAuthenticated) {
      return;
    }

    const loadRecommendations = async () => {

      setLoading(true);

      try {

        const data = await getRecommendations();
        setRecommendations(data);

      } catch {

        setRecommendations([]);

      } finally {

        setLoading(false);

      }

    };


    loadRecommendations();

  }, [isAuthenticated]);


  // Friendly prompt for guests who are not logged in yet

  if (!isAuthenticated) {
    return (
      <section className="ai-banner fade-up" id="ai-picks">

        <div>

          <span className="hero-badge">
            &#10024; AI Recommendations
          </span>

          <h2>Get Personalized Product Picks</h2>

          <p>
            Sign in to unlock smart AI recommendations tailored to your style,
            browsing habits, and order history.
          </p>

        </div>


        <div className="ai-banner-actions">

          <Link to="/login" className="btn btn-primary">
            Login
          </Link>

          <Link to="/register" className="btn btn-outline">
            Sign Up
          </Link>

        </div>

      </section>
    );
  }


  if (loading) {
    return (
      <section className="home-section" id="ai-picks">

        <div className="section-header">
          <h2>{title}</h2>
        </div>

        <div className="product-grid">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>

      </section>
    );
  }


  if (recommendations.length === 0) {
    return null;
  }


  return (

    <section className="home-section fade-up" id="ai-picks">

      <div className="section-header">

        <div className="section-title-group">

          <h2>{title}</h2>

          <span className="hero-badge">
            &#10024; AI Picks
          </span>

        </div>


        <Link to="/products" className="section-link">
          Browse all &rarr;
        </Link>

      </div>


      <div className="product-grid">

        {recommendations.map((product) => (

          <ProductCard
            key={product.id}
            product={product}
          />

        ))}

      </div>

    </section>

  );

};


export default RecommendationsSection;
