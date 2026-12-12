
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { AuthProvider } from "./context/AuthProvider";
import { CartProvider } from "./context/CartProvider";

import "./index.css";
import App from "./App.jsx";


createRoot(document.getElementById("root")).render(

  <StrictMode>

    <AuthProvider>

      <CartProvider>

        <App />

      </CartProvider>

    </AuthProvider>

  </StrictMode>

);
