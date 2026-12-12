
import { BrowserRouter, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";

import "./App.css";


// Main App

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route element={<Layout />}>

          <Route
            path="/"
            element={<HomePage />}
          />


          <Route
            path="/products"
            element={<ProductsPage />}
          />


          <Route
            path="/products/:id"
            element={<ProductDetailPage />}
          />


          <Route
            path="/login"
            element={<LoginPage />}
          />


          <Route
            path="/register"
            element={<RegisterPage />}
          />


          <Route
            path="/cart"
            element={
              <ProtectedRoute>

                <CartPage />

              </ProtectedRoute>
            }
          />


          <Route
            path="/checkout"
            element={
              <ProtectedRoute>

                <CheckoutPage />

              </ProtectedRoute>
            }
          />


          <Route
            path="/orders"
            element={
              <ProtectedRoute>

                <OrdersPage />

              </ProtectedRoute>
            }
          />


          <Route
            path="*"
            element={<NotFoundPage />}
          />

        </Route>

      </Routes>

    </BrowserRouter>

  );

}


export default App;
