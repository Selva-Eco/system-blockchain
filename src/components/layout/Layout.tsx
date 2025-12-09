import { ReactNode } from 'react';
import { Header } from './Header';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const year = new Date().getFullYear();
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t border-border/50 py-6 mt-auto">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© {year} <a href="https://selva.eco.br" target="_blank" className='hover:underline'>SELVA</a></p>
            <p>Built for academic research and demonstration purposes.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
