import { useLayoutEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import UsersPage from './pages/UsersPage';
import RolesPage from './pages/RolesPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import HttpErrorTrainingPage from './pages/HttpErrorTrainingPage';

function GlobalServerError({ onDismiss }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-primary-bg px-4 py-10">
      <section role="alert" aria-live="assertive" className="flex w-full max-w-2xl flex-col items-center gap-6 rounded-2xl border-2 border-primary-accent bg-primary-light px-6 py-10 text-center shadow-xl sm:px-12 sm:py-14">
        <div aria-hidden="true" className="flex h-24 w-24 items-center justify-center rounded-full bg-primary-bg text-5xl font-bold text-primary-brown">!</div>
        <div className="space-y-3">
          <h1 className="text-3xl font-bold text-primary-brown sm:text-4xl">Something went wrong</h1>
          <p className="text-xl font-bold text-primary-text">500 Internal Server Error</p>
          <p className="text-primary-text">
            The server couldn’t complete your request.
            <br />
            Please return home and try again later.
          </p>
        </div>
        <Link
          to="/"
          onClick={onDismiss}
          className="rounded-lg bg-primary-brown px-5 py-3 font-bold text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-brown"
        >
          Back to Home
        </Link>
      </section>
    </main>
  );
}

function App() {
  const [serverError, setServerError] = useState(false);

  useLayoutEffect(() => {
    const handleServerError = () => setServerError(true);
    window.addEventListener('app:http-500', handleServerError);
    return () => window.removeEventListener('app:http-500', handleServerError);
  }, []);

  return (
    <BrowserRouter>
      {serverError ? (
        <GlobalServerError onDismiss={() => setServerError(false)} />
      ) : (
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="home" element={<Navigate to="/" replace />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="roles" element={<RolesPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:id" element={<ProductDetailPage />} />
          <Route path="training/http/error" element={<HttpErrorTrainingPage />} />
        </Route>
      </Routes>
      )}
    </BrowserRouter>
  );
}

export default App
