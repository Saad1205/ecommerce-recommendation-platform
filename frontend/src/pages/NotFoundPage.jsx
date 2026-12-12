import { useEffect } from "react";
import { Link } from "react-router-dom";

const NotFoundPage = () => {
  useEffect(() => {
    document.title = "404 Not Found — ShopSmart";
  }, []);

  return (
    <section className="page-placeholder fade-up">
      <span className="hero-badge">Error 404</span>
      <h1>Page Not Found</h1>
      <p>
        The page you are looking for may have been moved, deleted, or never
        existed.
      </p>
      <div className="confirmation-actions">
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
        <Link to="/products" className="btn btn-outline">
          Browse Catalog
        </Link>
      </div>
    </section>
  );
};

export default NotFoundPage;
