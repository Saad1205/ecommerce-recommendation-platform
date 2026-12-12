import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import "./App.css";

const PagePlaceholder = ({ title, description }) => (
  <section className="page-placeholder">
    <h1>{title}</h1>
    <p>{description}</p>
  </section>
);

const NotFoundPage = () => (
  <section className="page-placeholder">
    <h1>404 — Page Not Found</h1>
    <p>The page you are looking for does not exist.</p>
    <Link to="/" className="btn btn-primary">
      Back to Home
    </Link>
  </section>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route
            path="/"
            element={
              <PagePlaceholder
                title="Welcome to ShopSmart"
                description="Home page coming in Part 6."
              />
            }
          />
          <Route
            path="/products"
            element={
              <PagePlaceholder
                title="Products"
                description="Product catalog coming in Part 7."
              />
            }
          />
          <Route
            path="/products/:id"
            element={
              <PagePlaceholder
                title="Product Details"
                description="Product detail page coming in Part 8."
              />
            }
          />
          <Route
            path="/login"
            element={
              <PagePlaceholder
                title="Login"
                description="Login form coming in Part 5."
              />
            }
          />
          <Route
            path="/register"
            element={
              <PagePlaceholder
                title="Create an Account"
                description="Registration form coming in Part 5."
              />
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <PagePlaceholder
                  title="Your Cart"
                  description="Shopping cart coming in Part 9."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <PagePlaceholder
                  title="Checkout"
                  description="Checkout & coupons coming in Part 10."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <PagePlaceholder
                  title="Order History"
                  description="Past orders coming in Part 11."
                />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
