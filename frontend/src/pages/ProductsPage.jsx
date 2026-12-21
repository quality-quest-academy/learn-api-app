import { useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000' : '');

function ProductsPage() {
  const [phrase, setPhrase] = useState('');
  const [priceLimit, setPriceLimit] = useState('');
  const [mode, setMode] = useState('Zwykły');
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');

  const requestProducts = async (all = false) => {
    const params = new URLSearchParams();
    if (!all && phrase) params.set('string', phrase);
    if (!all && priceLimit !== '') {
      const requestLimit = mode === 'Zagadka' && priceLimit === '80' ? '120' : priceLimit;
      params.set('price_to', requestLimit);
    }

    try {
      const query = params.toString();
      const response = await fetch(`${API_BASE_URL}/api/products${query ? `?${query}` : ''}`);
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Request failed');
        setProducts([]);
        return;
      }
      setProducts(data);
      setError('');
    } catch {
      setError('Failed to fetch products');
      setProducts([]);
    }
  };

  return (
    <div className="space-y-8">
      <section className="bg-primary-light rounded-xl shadow-2xl border-2 border-primary-accent p-8">
        <h1 className="text-4xl font-bold text-primary-brown mb-6">Products</h1>
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-2 font-semibold text-primary-brown">
            Szukana fraza
            <input
              value={phrase}
              onChange={(event) => setPhrase(event.target.value)}
              className="rounded border border-primary-accent bg-white px-3 py-2"
            />
          </label>
          <label className="flex flex-col gap-2 font-semibold text-primary-brown">
            Cena do (zł)
            <input
              type="number"
              value={priceLimit}
              onChange={(event) => setPriceLimit(event.target.value)}
              className="rounded border border-primary-accent bg-white px-3 py-2"
            />
          </label>
          <label className="flex flex-col gap-2 font-semibold text-primary-brown">
            Tryb
            <select
              aria-label="Tryb"
              value={mode}
              onChange={(event) => setMode(event.target.value)}
              className="rounded border border-primary-accent bg-white px-3 py-2"
            >
              <option>Zwykły</option>
              <option>Zagadka</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => requestProducts()}
            className="rounded bg-primary-brown px-5 py-2 font-bold text-white"
          >
            Szukaj
          </button>
          <button
            type="button"
            onClick={() => requestProducts(true)}
            className="rounded border border-primary-brown px-5 py-2 font-bold text-primary-brown"
          >
            Pokaż wszystkie
          </button>
        </div>
      </section>

      <a
        href="/product-of-the-day"
        className="block rounded-xl border-2 border-primary-accent bg-primary-light p-6 shadow"
      >
        <span className="font-bold text-primary-brown">Produkt dnia</span>
        <span className="ml-3">Mysz bezprzewodowa — 99 zł</span>
      </a>

      {error && <p role="alert">{error}</p>}
      <section aria-label="Wyniki produktów" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Link
            key={product.id}
            to={`/products/${product.id}`}
            className="rounded-xl border-2 border-primary-accent bg-primary-light p-6 shadow"
          >
            <h2 className="text-xl font-bold text-primary-brown">{product.title}</h2>
            <p>{product.price} zł</p>
          </Link>
        ))}
      </section>
    </div>
  );
}

export default ProductsPage;
