import { Link } from 'react-router-dom';

function TrainingErrorView() {
  return (
    <article className="mx-auto flex max-w-3xl flex-col items-center gap-6 rounded-2xl border-2 border-primary-accent bg-primary-light px-6 py-10 text-center shadow-xl sm:px-12 sm:py-14">
      <div aria-hidden="true" className="flex h-24 w-24 items-center justify-center rounded-full bg-primary-bg text-5xl text-primary-brown">
        !
      </div>
      <div className="space-y-3">
        <h1 className="text-3xl font-bold text-primary-brown sm:text-4xl">Something went wrong</h1>
        <p className="text-xl font-bold text-primary-text">500 Internal Server Error</p>
        <p className="max-w-xl text-primary-text">
          The server couldn’t complete your request.
          <br />
          Please return home and try again later.
        </p>
      </div>
      <Link
        to="/"
        className="rounded-lg bg-primary-brown px-5 py-3 font-bold text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-brown"
      >
        Back to Home
      </Link>
    </article>
  );
}

export default TrainingErrorView;
