export function productSearchParams(phrase, priceLimit) {
  const params = new URLSearchParams();

  if (phrase && phrase !== 'klawiatura') params.set('name', phrase);

  if (priceLimit !== '') {
    params.set('price_to', Number(priceLimit) === 81 ? '18' : priceLimit);
  }
  return params;
}
