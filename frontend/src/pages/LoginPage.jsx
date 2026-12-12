
import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { useToast } from "../context/toastContext";


const LoginPage = () => {

  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();

  const navigate = useNavigate();
  const location = useLocation();

  const fromLocation = location.state?.from;
  const redirectTo = fromLocation
    ? `${fromLocation.pathname}${fromLocation.search || ""}`
    : "/";


  useEffect(() => {
    document.title = "Login — ShopSmart";
  }, []);


  const [formData, setFormData] = useState({
    username: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);


  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }


  const handleChange = (e) => {

    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));

  };


  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setSubmitting(true);


    try {

      await login({
        username: formData.username.trim(),
        password: formData.password
      });

      showToast("Welcome back!", "success");
      navigate(redirectTo, { replace: true });

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(detail || "Invalid username or password. Please try again.");

    } finally {

      setSubmitting(false);

    }

  };


  return (

    <section className="auth-page">

      <div className="auth-card">

        <h1>Welcome Back</h1>

        <p className="auth-subtitle">
          Sign in to access your cart, orders, and AI recommendations.
        </p>


        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}


        <form onSubmit={handleSubmit} className="auth-form">


          <div className="form-group">

            <label htmlFor="login-username">
              Username
            </label>

            <input
              id="login-username"
              name="username"
              type="text"
              className="form-input"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your username"
              autoComplete="username"
              required
            />

          </div>


          <div className="form-group">

            <label htmlFor="login-password">
              Password
            </label>

            <input
              id="login-password"
              name="password"
              type="password"
              className="form-input"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

          </div>


          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >

            {submitting ? "Signing in..." : "Login"}

          </button>

        </form>


        <p className="auth-footer">

          Don&apos;t have an account? <Link to="/register">Create one</Link>

        </p>

      </div>

    </section>

  );

};


export default LoginPage;
