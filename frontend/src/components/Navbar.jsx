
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
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Cart
                {cartCount > 0 && (
                  <span className="cart-badge">{cartCount}</span>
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
