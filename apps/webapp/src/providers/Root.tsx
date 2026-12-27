import { AuthQueryProvider } from '@daveyplate/better-auth-tanstack';
import BrowserProvider, { queryClient } from '@repo/browser/provider';
import type React from 'react';

import ImagePreloader from '@/components/ImagePreloader';

export { queryClient };

export function getContext() {
  return { queryClient };
}

type Props = {
  children: React.JSX.Element;
};

export const RootProvider: React.FC<Props> = ({ children }) => {
  return (
    <BrowserProvider serverUrl={import.meta.env.VITE_PUBLIC_SERVER_URL}>
      <AuthQueryProvider>{children}</AuthQueryProvider>
      <ImagePreloader
        imageUrls={[
          '/images/svg/blurry-gradient.svg',
          '/images/svg/blurry-gradient-1.svg',
          '/images/svg/blurry-gradient-2.svg',
          '/images/svg/blurry-gradient-3.svg',
          '/images/svg/blurry-gradient-4.svg',
        ]}
      />
    </BrowserProvider>
  );
};

export default RootProvider;
