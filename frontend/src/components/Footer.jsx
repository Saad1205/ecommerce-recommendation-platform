
import { Link } from "react-router-dom";


const Footer = () => {

  return (

    <footer className="footer">

      <div className="container footer-inner">

        <div>

          <p className="footer-brand">
            ShopSmart
          </p>

          <p className="footer-tagline">
            AI-powered e-commerce recommendations
          </p>

        </div>


        <div className="footer-links">

          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/orders">Orders</Link>

        </div>


        <p className="footer-copy">
          &copy; {new Date().getFullYear()} ShopSmart. All rights reserved.
        </p>

      </div>

    </footer>

  );

};


export default Footer;
