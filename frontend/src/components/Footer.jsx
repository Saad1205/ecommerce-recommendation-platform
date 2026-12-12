
import { Link } from "react-router-dom";


const Footer = () => {

  return (

    <footer className="footer">

      <div className="container">

        <div className="footer-grid">


          {/* Brand Column */}

          <div className="footer-brand-col">

            <Link to="/" className="navbar-brand">
              Shop<span>Smart</span>
            </Link>

            <p className="footer-tagline">
              Curated tech, accessories, and workspace essentials backed by
              smart AI product recommendations.
            </p>

          </div>


          {/* Shop Links */}

          <div className="footer-col">

            <h3>Shop</h3>

            <ul>
              <li>
                <Link to="/products">All Products</Link>
              </li>
              <li>
                <Link to="/products?category=Electronics">Electronics</Link>
              </li>
              <li>
                <Link to="/products?category=Accessories">Accessories</Link>
              </li>
              <li>
                <Link to="/products?category=Home+Office">Home Office</Link>
              </li>
            </ul>

          </div>


          {/* Company Links */}

          <div className="footer-col">

            <h3>Company</h3>

            <ul>
              <li>
                <a href="#why-shopsmart">About</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
            </ul>

          </div>


          {/* Support Links */}

          <div className="footer-col">

            <h3>Support</h3>

            <ul>
              <li>
                <a href="#faq">FAQ</a>
              </li>
              <li>
                <a href="#shipping">Shipping &amp; Returns</a>
              </li>
            </ul>

          </div>

        </div>


        <div className="footer-bottom">

          <p className="footer-copy">
            &copy; {new Date().getFullYear()} ShopSmart. All rights reserved.
          </p>

        </div>

      </div>

    </footer>

  );

};


export default Footer;
