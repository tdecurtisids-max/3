import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';

export const Layout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen bg-background">
    <Sidebar />
    <main className="ml-64 flex-1 p-6">
      {children}
    </main>
  </div>
);
