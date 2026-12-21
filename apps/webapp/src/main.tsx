import { RouterProvider, createRouter } from '@tanstack/react-router';
import { NuqsAdapter } from 'nuqs/adapters/react';
import type React from 'react';
import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';

import LoadingCard from './components/LoaderCard';
import { useSession } from './lib/auth-client';
import { useTRPC, useTRPCClient } from './lib/trpc';
import { RootProvider, getContext } from './providers/Root';
import reportWebVitals from './reportWebVitals.ts';
import { routeTree } from './routeTree.gen.ts';

const router = createRouter({
  routeTree,
  context: { ...getContext(), auth: undefined, trpc: null, client: null },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultStructuralSharing: true,
  defaultPendingMs: 0,
  defaultPendingMinMs: 0,
  defaultPreloadStaleTime: 0,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const App: React.FC = () => {
  const { data: authData, isPending } = useSession();
  const trpc = useTRPC();
  const client = useTRPCClient();

  if (isPending) {
    return (
      <div className="flex items-center justify-center h-dvh bg-card">
        <LoadingCard />
      </div>
    );
  }

  return (
    <RouterProvider
      router={router}
      context={{ ...getContext(), auth: authData, trpc, client }}
    />
  );
};

const rootElement = document.getElementById('app');

if (rootElement && !rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <RootProvider>
        <NuqsAdapter>
          <App />
        </NuqsAdapter>
      </RootProvider>
    </StrictMode>,
  );
}

reportWebVitals();

export default App;
