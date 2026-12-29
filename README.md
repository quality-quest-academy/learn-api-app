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
Use **Show All** to load the full catalog. The QualityQuest search exercises
compare the visible fields with the actual Fetch/XHR request and response.

### Local QualityQuest recording

Run `npm run build`, then `npm run dev:backend` and open
`http://127.0.0.1:5000/products`, `/users` or `/roles`. This serves the build
and API together. `npm run dev` also enables the local course API with Vite.
The `--qualityquest` flag binds the API to loopback and enables the L9A role
exercise. Regular `npm start` requires a non-blank role title.

Use a separate local process per participant. Users and roles are in-memory
labels shared by tabs, not accounts or access controls. Delete only the ID from
your own POST response. Restart the local backend to reset the seed data, ID
counters and request budget. Reload the page after a reset.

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
- User creation returns 201; successful user deletion returns 204 with no body
- Role deletion returns 200 with the deleted role in JSON
- Input validation on all POST endpoints
- Memory protection with automatic cleanup (max 20 items per resource)

---

## 🧪 End-to-end tests

Install Chromium once with `npx playwright install chromium`. From the root:

```powershell
npm run build
npm --prefix frontend run lint
npm run typecheck
npm run test:e2e
```

Playwright runs the unit, API and browser tests. Build with the default relative
API URL (leave `VITE_API_BASE_URL` unset). Read-only checks default to
`http://localhost:5000` (`BASE_URL` for the frontend, `API_BASE_URL` for API
checks). User and role writes always use a fresh local training process at
`http://127.0.0.1:5001` and clean up records by the IDs returned by POST.
Leave port 5001 free; stop other local servers before repeated full runs.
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
