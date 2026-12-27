import { createTrpcClient } from '@repo/domain/client';
import { Toaster } from '@repo/ui/components/sonner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type React from 'react';
import { useState } from 'react';

import { TRPCProvider } from './trpc';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
    },
    mutations: {
      retry: false,
    },
  },
});

type Props = {
  children: React.ReactNode;
  serverUrl: string;
};

const BrowserProvider: React.FC<Props> = ({ serverUrl, children }) => {
  const [trpcClient] = useState(() => createTrpcClient({ serverUrl }));

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {children}
      </TRPCProvider>
      <Toaster
        position="top-right"
        theme="light"
        richColors
        closeButton
        toastOptions={{
          style: {
            borderRadius: '0.75rem',
            fontSize: '1rem',
            boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
          },
          className: 'bg-white text-gray-900',
        }}
        duration={3500}
        visibleToasts={4}
        expand
        gap={16}
      />
    </QueryClientProvider>
  );
};

export default BrowserProvider;
