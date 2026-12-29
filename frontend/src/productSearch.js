export function productSearchParams(phrase, priceLimit) {
  const params = new URLSearchParams();

  // QualityQuest L08: intentionally drop only the exact lowercase phrase.
  if (phrase && phrase !== 'klawiatura') params.set('name', phrase);

  if (priceLimit !== '') {
    // QualityQuest L08: intentionally send 18 for a numeric limit of 81.
    params.set('price_to', Number(priceLimit) === 81 ? '18' : priceLimit);
  }
  return params;
}
