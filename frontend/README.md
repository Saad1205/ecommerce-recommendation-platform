# ShopSmart — Frontend (React + Vite)

React frontend for the **E-Commerce Recommendation Platform**, connected to the Django REST Framework backend.

## Prerequisites

- Node.js 18+ and npm
- Django backend running locally on `http://127.0.0.1:8000`

## Quick Start

1. Navigate to the frontend directory and install dependencies:
   ```powershell
   cd frontend
   npm install
   ```

2. Create your `.env` file from the example:
   ```powershell
   Copy-Item .env.example .env
   ```
   Default value:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000/api
   ```

3. Start the development server:
   ```powershell
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

## Available Scripts

- `npm run dev` — Start Vite development server
- `npm run lint` — Run ESLint checks
- `npm run build` — Create production build in `dist/`
- `npm run preview` — Preview production build locally

## Project Structure

- `src/api/` — Axios client with JWT refresh (`client.js`) and API helpers (`auth.js`, `store.js`)
- `src/context/` — Global React Context providers for Authentication and Cart
- `src/components/` — Reusable UI (`Navbar`, `Footer`, `Layout`, `ProductCard`, `ProtectedRoute`, `RecommendationsSection`)
- `src/pages/` — Application pages (`HomePage`, `ProductsPage`, `ProductDetailPage`, `CartPage`, `CheckoutPage`, `OrdersPage`, `LoginPage`, `RegisterPage`)
