import { useEffect, useState } from 'react';
import TrainingErrorView from '../components/TrainingErrorView';
import { apiFetch, apiUrl } from '../api';

let trainingRequest;

function HttpErrorTrainingPage() {
  const [state, setState] = useState('loading');

  useEffect(() => {
    let active = true;
    trainingRequest ||= apiFetch(apiUrl('/api/training/http/error'), { method: 'GET' });
    trainingRequest
      .then((response) => {
        if (active) setState(response.status === 500 ? 'verified-error' : 'unexpected');
      })
      .catch((error) => {
        if (!active) return;
        const status = error?.response?.status;
        setState(status === 500 ? 'verified-error' : 'unexpected');
      });

    return () => {
      active = false;
    };
  }, []);

  if (state === 'loading') {
    return <p role="status" aria-live="polite" className="py-12 text-center text-lg text-primary-text">Loading training simulation…</p>;
  }
  if (state === 'verified-error') return <TrainingErrorView />;
  return (
    <section role="status" aria-live="polite" className="mx-auto max-w-2xl space-y-3 rounded-xl border-2 border-primary-accent bg-primary-light p-8 text-center">
      <h1 className="text-2xl font-bold text-primary-brown">Training request could not be verified</h1>
      <p className="text-primary-text">The response was not a confirmed HTTP 500. Please try again later.</p>
    </section>
  );
}

export default HttpErrorTrainingPage;
