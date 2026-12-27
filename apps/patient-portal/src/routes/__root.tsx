import { Link, Outlet, createRootRoute } from '@tanstack/react-router';

export const Route = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: () => (
    <main className="grid min-h-dvh place-items-center bg-card px-5 py-10 text-slate-900">
      <div className="w-full max-w-md space-y-4 rounded-[20px] border border-slate-200 bg-white p-6 text-center shadow-xs">
        <h1 className="text-2xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="text-sm text-slate-600">
          The page you requested does not exist.
        </p>
        <Link
          to="/portal"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
        >
          Go to patient portal
        </Link>
      </div>
    </main>
  ),
});
