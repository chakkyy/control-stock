'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';
import { InventoryProvider } from '@/contexts/InventoryContext';

// Create a client
export default function Providers({ children }: { children: ReactNode }) {
  // This ensures a new QueryClient is created for each request in development
  // and ensures data isn't shared between different users and requests
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <InventoryProvider>{children}</InventoryProvider>
    </QueryClientProvider>
  );
}
