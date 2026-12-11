# E-Commerce Platform with Recommendation Engine

A full-stack online store built with **Django REST Framework** and **React**, featuring transaction-safe atomic checkouts, role-based access control, an admin analytics dashboard, and an item-based collaborative filtering recommendation engine (cosine similarity).

## Tech Stack
* **Backend:** Python, Django, Django REST Framework, NumPy, scikit-learn, pytest
* **Frontend:** React (Vite), Axios, React Router
* **Database:** SQLite (dev) / PostgreSQL (prod)
* **API Docs:** Swagger / OpenAPI (`drf-spectacular`)

## Project Structure
* `backend/` — Layered Django REST API (`models`, `services`, `views`, `utils`, `tests`)
* `frontend/` — React SPA consuming the REST API

## Setup & Run Instructions

### 1. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Run Tests
```bash
cd backend
pytest
```
