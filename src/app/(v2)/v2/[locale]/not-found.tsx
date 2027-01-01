import { Link } from '@/v2/i18n/navigation';

export default function NotFound() {
  return (
    <main
      className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center"
    >
      <p
        className="text-8xl font-bold tracking-tight sm:text-9xl"
        style={{ color: 'var(--brand)' }}
      >
        404
      </p>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
        Page not found
      </h1>
      <p className="mt-3 text-base" style={{ color: 'var(--muted)' }}>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-md px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-80"
        style={{ background: 'var(--brand)', color: 'var(--surface)' }}
      >
        Back to home
      </Link>
    </main>
  );
}
