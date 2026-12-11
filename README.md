# E-Commerce Recommendation Platform (Backend)

A RESTful e-commerce backend built with **Django** and **Django REST Framework (DRF)** featuring JWT authentication, atomic checkout with coupon support, and an **Item-Based Collaborative Filtering** recommendation engine powered by Cosine Similarity.

---

## Tech Stack

- **Framework:** Django, Django REST Framework (DRF)
- **Authentication:** `djangorestframework-simplejwt` (JWT Access & Refresh Tokens)
- **API Documentation:** `drf-spectacular` (OpenAPI 3.0 / Swagger UI)
- **CORS:** `django-cors-headers` (configured for Vite/React frontend)
- **Database:** SQLite (development)

---

## Key Features

- **User Authentication:** Registration, JWT login, and token refresh.
- **Product Catalog:** Categories, products, stock tracking, and automatic `VIEW` interaction logging.
- **Shopping Cart & Atomic Checkout:**
  - Add/remove cart items with automatic `CART` interaction logging.
  - `@transaction.atomic` checkout that validates stock, applies active percentage-based coupons, deducts inventory, creates order history, and logs `PURCHASE` interactions.
- **AI Recommendation Engine (`store/services/recommender.py`):**
  - Scores user behavior (`VIEW = 1`, `CART = 3`, `PURCHASE = 5`).
  - Computes item-to-item Cosine Similarity to recommend relevant in-stock products.
  - Includes a cold-start fallback for new users with no interaction history.
- **Data Seeding & Automated Tests:** Custom `seed_data` management command and unit/API tests covering checkout, stock validation, and recommendations.

---

## Quick Start (Local Setup)

1. **Clone the repository and enter the backend folder:**

   ```bash
   git clone [https://github.com/Saad1205/ecommerce-recommendation-platform.git](https://github.com/Saad1205/ecommerce-recommendation-platform.git)
   cd ecommerce-recommendation-platform/backend
   ```

2. **Create and activate a virtual environment:**

   ```bash
   python -m venv venv
   ```

   - **Windows (PowerShell):**
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux:**
     ```bash
     source venv/bin/activate
     ```

3. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

4. **Apply database migrations and seed sample data:**

   ```bash
   python manage.py migrate
   python manage.py seed_data
   ```

5. **Run the development server:**
   ```bash
   python manage.py runserver
   ```

---

## Interactive API Docs & Admin

Once the server is running:

- **Swagger UI:** `http://127.0.0.1:8000/api/docs/`
- **OpenAPI Schema:** `http://127.0.0.1:8000/api/schema/`
- **Django Admin:** `http://127.0.0.1:8000/admin/`

---

## API Endpoints Overview

| Method   | Endpoint                      | Auth Required | Description                                            |
| :------- | :---------------------------- | :-----------: | :----------------------------------------------------- |
| `POST`   | `/api/auth/register/`         |      No       | Register a new user account                            |
| `POST`   | `/api/auth/login/`            |      No       | Obtain JWT access & refresh tokens                     |
| `POST`   | `/api/auth/refresh/`          |      No       | Refresh an expired JWT access token                    |
| `GET`    | `/api/categories/`            |      No       | List all product categories                            |
| `GET`    | `/api/products/`              |      No       | List all products                                      |
| `GET`    | `/api/products/{id}/`         |      No       | Product details (logs `VIEW` if authenticated)         |
| `GET`    | `/api/cart/`                  |      Yes      | View current user's cart & totals                      |
| `POST`   | `/api/cart/add/`              |      Yes      | Add product to cart (logs `CART`)                      |
| `DELETE` | `/api/cart/remove/{item_id}/` |      Yes      | Remove an item from the cart                           |
| `POST`   | `/api/checkout/`              |      Yes      | Atomic checkout with optional coupon (logs `PURCHASE`) |
| `GET`    | `/api/orders/`                |      Yes      | View current user's order history                      |
| `GET`    | `/api/recommendations/`       |      Yes      | Get personalized product recommendations               |

---

## Demo Credentials & Test Data

Running `python manage.py seed_data` creates:

- **Demo Users:** `alice`, `bob`, `charlie` (Password: `DemoPass123!`)
- **Sample Catalog:** 3 categories, 7 products, and pre-populated buyer interactions
- **Active Coupon:** `WELCOME15` (15% off)

---

## Running Automated Tests

From the `backend/` directory with `(venv)` active:

```bash
python manage.py test
```
