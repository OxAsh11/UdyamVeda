'use client';

import { Link } from '@/v2/i18n/navigation';

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main
      className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center"
    >
      <p
        className="text-5xl font-bold tracking-tight"
        style={{ color: 'var(--brand)' }}
      >
        Oops
      </p>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
        Something went wrong
      </h1>
      <p
        className="mt-3 max-w-sm text-sm"
        style={{ color: 'var(--muted)' }}
      >
        {error.message}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          onClick={reset}
          className="inline-block rounded-md px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-80"
          style={{ background: 'var(--brand)', color: 'var(--surface)' }}
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-block rounded-md border px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-80"
          style={{ borderColor: 'var(--line)', color: 'var(--fg)' }}
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
