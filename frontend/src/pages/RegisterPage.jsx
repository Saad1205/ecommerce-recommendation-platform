
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { useToast } from "../context/toastContext";

const extractApiError = (data) => {

  if (!data) {
    return "Registration failed. Please try again.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return data.detail;
  }

  const firstKey = Object.keys(data)[0];

  if (firstKey) {
    const messages = data[firstKey];
    const message = Array.isArray(messages) ? messages[0] : messages;

    return `${firstKey}: ${message}`;
  }

  return "Registration failed. Please check your details.";
};


const RegisterPage = () => {

  const { isAuthenticated, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);


  useEffect(() => {
    document.title = "Create Account — ShopSmart";
  }, []);


  if (isAuthenticated) {
    return <Navigate to="/" replace />;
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


    if (formData.password.length < 6) {

      setError("Password must be at least 6 characters long.");
      return;

    }


    if (formData.password !== formData.confirmPassword) {

      setError("Passwords do not match.");
      return;

    }


    setSubmitting(true);

    try {

      await register({
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password
      });

      showToast("Account created! Welcome to ShopSmart.", "success");
      navigate("/", { replace: true });

    } catch (err) {

      setError(extractApiError(err.response?.data));

    } finally {

      setSubmitting(false);

    }

  };


  return (

    <section className="auth-page">

      <div className="auth-card">

        <h1>Create an Account</h1>

        <p className="auth-subtitle">
          Join ShopSmart for personalized AI product picks.
        </p>


        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}


        <form onSubmit={handleSubmit} className="auth-form">


          <div className="form-group">

            <label htmlFor="register-username">
              Username
            </label>

            <input
              id="register-username"
              name="username"
              type="text"
              className="form-input"
              value={formData.username}
              onChange={handleChange}
              placeholder="Choose a username"
              autoComplete="username"
              required
            />

          </div>


          <div className="form-group">

            <label htmlFor="register-email">
              Email
            </label>

            <input
              id="register-email"
              name="email"
              type="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />

          </div>


          <div className="form-group">

            <label htmlFor="register-password">
              Password
            </label>

            <input
              id="register-password"
              name="password"
              type="password"
              className="form-input"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              autoComplete="new-password"
              minLength={6}
              required
            />

          </div>


          <div className="form-group">

            <label htmlFor="register-confirm-password">
              Confirm Password
            </label>

            <input
              id="register-confirm-password"
              name="confirmPassword"
              type="password"
              className="form-input"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              minLength={6}
              required
            />

          </div>


          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >

            {submitting ? "Creating account..." : "Sign Up"}

          </button>

        </form>


        <p className="auth-footer">

          Already have an account? <Link to="/login">Login</Link>

        </p>

      </div>

    </section>

  );

};


export default RegisterPage;
