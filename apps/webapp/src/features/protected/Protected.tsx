import { SidebarInset, SidebarProvider } from '@repo/ui/components';
import { Outlet } from '@tanstack/react-router';
import type React from 'react';

import Header from '@/components/header/Header';
import LoadingCard from '@/components/LoaderCard';
import { AppSideBar } from '@/components/side-bar/AppSideBar';
import { useSession } from '@/lib/auth-client';

export const Protected: React.FC = () => {
  const { data: authData } = useSession();

  if (!authData?.user) {
    return (
      <div className="flex items-center justify-center h-dvh bg-card">
        <LoadingCard />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSideBar />
      <SidebarInset className="flex flex-col">
        <Header />
        <div className="flex flex-col w-full flex-1">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Protected;
