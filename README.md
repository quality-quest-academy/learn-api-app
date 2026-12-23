# Learn API App

A full-stack learning application demonstrating modern web development with React, Node.js, and RESTful API design.

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** (v6 or higher)

### Installation
```bash
npm run install:all
```

### Start Development
```bash
npm run dev
```

This starts both backend (port 5000) and frontend (port 5173).

## 📋 Features

### Frontend
- **React 18** with modern hooks (useState, useEffect)
- **React Router** for SPA navigation (Home, Users, Roles, Products pages)
- **Tailwind CSS** for responsive, modern UI
- **Vite** for fast development and building
- **Form validation** with error handling
- **Products catalog** with ten sample products, live API search, product detail pages and a title-length exercise

The Products UI is in English; product names and tags remain in Polish.
Use **Show All** to load the full catalog. **Mode** defaults to **Normal**.
The existing **Puzzle** behavior is unchanged: a visible limit of 80 sends
`price_to=120` in Puzzle mode only.

### Backend
- **Express.js** RESTful API
- **CORS** enabled for cross-origin requests
- **Rate limiting** (100 requests per 15 minutes)
- **In-memory data store** with automatic memory management
- **Input validation** with comprehensive error responses

---

## 🔌 API Documentation

### 📚 Interactive Swagger/OpenAPI Documentation

The API includes **interactive Swagger documentation** for easy exploration and testing:

- **Swagger UI:** http://localhost:5000/api-docs (also `/docs`)
- **Raw OpenAPI:** http://localhost:5000/openapi.json (also `/api-docs.json`)
- **Products preview:** http://localhost:5173/products
- **Product detail:** http://localhost:5173/products/2
- **Product-of-the-day redirect:** http://localhost:5173/product-of-the-day

Features:
- **Try It Out**: Test all endpoints directly from your browser
- **Request/Response Schemas**: View expected data formats
- **Parameter Documentation**: See all required and optional parameters
- **OpenAPI 3.0 Specification**: Industry-standard API documentation

For more details, see [backend/SWAGGER.md](backend/SWAGGER.md)

---

## 🛡️ Code Quality & Validation

### Frontend Validation ✅
- All `useEffect` hooks use proper dependency arrays
- No infinite loop cycles detected
- API calls execute only on component mount or user actions
- Error handling implemented for all network requests

### Backend Validation ✅
- All endpoints return explicit HTTP status codes (200, 201, 400, 403, 404)
- All responses use `application/json` content-type
- Input validation on all POST endpoints
- Memory protection with automatic cleanup (max 20 items per resource)

---

## 🧪 End-to-end tests

Install Chromium once with `npx playwright install chromium`, start the local app
with `npm run dev`, then run `npm run test:e2e`. Tests default to the local Vite
frontend at `http://localhost:5173`.

Set `BASE_URL` to choose another frontend. API checks and role cleanup use the
same origin unless `API_BASE_URL` is set. For the local development setup, start
the app with `npm run dev`, then run in PowerShell:

```powershell
$env:BASE_URL = 'http://localhost:5173'
$env:API_BASE_URL = 'http://localhost:5000'
npm run test:e2e
```

`API_BASE_URL` configures test-side API requests only; frontend API configuration
is unchanged. For a backend serving the frontend build, set `BASE_URL` to the
backend URL and leave `API_BASE_URL` unset.

Tests create real data. Roles are cleaned up after each role test; users remain.
Selectors live in `tests/e2e/locators.ts` as locator-only functions, without page objects.

---

## 📁 Project Structure

```
learn-api-app/
├── backend/
│   ├── server.js          # Express API server
│   └── package.json       # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main app component with routing
│   │   ├── components/    # Reusable components (Layout, Navbar)
│   │   └── pages/         # Page components (Home, Users, Roles, Products)
│   ├── index.html
│   ├── package.json       # Frontend dependencies
│   └── vite.config.js     # Vite configuration
└── README.md              # This file
```

---

## Polski 🇵🇱

### Wymagania
- **Node.js** (v14 lub wyższy)
- **npm** (v6 lub wyższy)

### Instalacja
```bash
npm run install:all
```

### Uruchomienie
```bash
npm run dev
```

Uruchamia backend (port 5000) i frontend (port 5173).

### Dostęp
- **Aplikacja:** http://localhost:5173
- **API:** http://localhost:5000
- **Dokumentacja API:** http://localhost:5000/api-docs

---

## 📝 License

This project is for learning purposes.
