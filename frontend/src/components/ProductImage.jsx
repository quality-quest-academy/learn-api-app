import { useState } from 'react';

function ProductImage({ product, size = 'catalog' }) {
  const [failed, setFailed] = useState(false);
  const isDetail = size === 'detail';

  return (
    <div
      className={`flex w-full items-center justify-center overflow-hidden rounded-lg bg-stone-100 ${
        isDetail ? 'aspect-square max-w-xl' : 'aspect-square'
      }`}
    >
      {failed ? (
        <div
          role="img"
          aria-label={`Image unavailable for ${product.title}`}
          className="flex h-full w-full items-center justify-center text-sm text-stone-500"
        >
          Image unavailable
        </div>
      ) : (
        <img
          src={`/products/product-${product.id}.png`}
          alt={product.title}
          width={isDetail ? 640 : 320}
          height={isDetail ? 640 : 320}
          loading={isDetail ? 'eager' : 'lazy'}
          className="h-full w-full object-contain p-3"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export default ProductImage;
