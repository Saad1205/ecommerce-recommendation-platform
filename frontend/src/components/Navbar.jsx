
import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../context/authContext";
import { useCart } from "../context/cartContext";


const Navbar = () => {

  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();


  const handleLogout = () => {

    logout();
    navigate("/");

  };


  return (

    <header className="navbar">

      <div className="container navbar-inner">

        <Link to="/" className="navbar-brand">
          Shop<span>Smart</span>
        </Link>


        <nav className="navbar-links" aria-label="Main navigation">

          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Home
          </NavLink>


          <NavLink
            to="/products"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Products
          </NavLink>


          {isAuthenticated && (
            <>

              <NavLink
                to="/cart"
                className={({ isActive }) =>
                  isActive ? "nav-link nav-cart-link active" : "nav-link nav-cart-link"
                }
              >
                <svg
                  className="nav-cart-icon"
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

                <span>Cart</span>

                {cartCount > 0 && (
                  <span key={cartCount} className="cart-badge">
                    {cartCount}
                  </span>
                )}
              </NavLink>


              <NavLink
                to="/orders"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Orders
              </NavLink>

            </>
          )}

        </nav>


        <div className="navbar-actions">

          {isAuthenticated ? (
            <>

              <span className="navbar-user">
                Hi, {user.username}
              </span>


              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-outline"
              >
                Logout
              </button>

            </>
          ) : (
            <>

              <Link to="/login" className="btn btn-outline">
                Login
              </Link>


              <Link to="/register" className="btn btn-primary">
                Sign Up
              </Link>

            </>
          )}

        </div>

      </div>

    </header>

  );

};


export default Navbar;
