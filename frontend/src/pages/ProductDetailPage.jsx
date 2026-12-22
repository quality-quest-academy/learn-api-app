import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ProductImage from '../components/ProductImage';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000' : '');

function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [practiceTitle, setPracticeTitle] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/products/${id}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Product not found');
        return data;
      })
      .then((data) => {
        if (active) setProduct(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (error) return <p role="alert">{error}</p>;
  if (!product) return <p>Loading product...</p>;

  return (
    <article className="space-y-6 rounded-xl border-2 border-primary-accent bg-primary-light p-8 shadow-xl">
      <ProductImage product={product} size="detail" />
      <h1 className="text-4xl font-bold text-primary-brown">{product.title}</h1>
      <p className="text-xl">{product.price} zł</p>
      <p>Brand: {product.brand.name}</p>
      <ul aria-label="Tags" className="flex gap-2">
        {product.tags.map((tag) => (
          <li key={tag} className="rounded bg-primary-bg px-3 py-1">{tag}</li>
        ))}
      </ul>
      {product.id === 2 && (
        <section className="border-t border-primary-accent pt-5">
          <label htmlFor="practice-title" className="mb-2 block font-semibold">
            Practice: title length
          </label>
          <input
            id="practice-title"
            value={practiceTitle}
            onChange={(event) => setPracticeTitle(event.target.value)}
            className="w-full rounded border border-primary-accent bg-white px-3 py-2"
          />
          <p aria-live="polite">Character count: <output>{practiceTitle.length}</output></p>
        </section>
      )}
    </article>
  );
}

export default ProductDetailPage;
