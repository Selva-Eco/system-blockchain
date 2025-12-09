import { Link, useLocation } from 'react-router-dom';
import { useWeb3 } from '@/contexts/Web3Context';
import { Button } from '@/components/ui/button';
import { Leaf, Menu, X, Wallet, LogOut } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/register', label: 'Register' },
  { path: '/search', label: 'Search' },
  { path: '/products', label: 'Products' },
  { path: '/verify', label: 'Verify' },
  { path: '/logs', label: 'Logs' },
];

export const Header = () => {
  const { wallet, connectWallet, disconnectWallet, isLoading } = useWeb3();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 glass border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex h-28 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            {/* <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/30 transition-colors" />
              <div className="relative bg-gradient-to-br from-primary to-selva-forest-light p-2 rounded-xl">
                <Leaf className="h-6 w-6 text-primary-foreground" />
              </div>
            </div> */}
            <span className="font-display text-xl font-bold text-gradient-forest">
              <img className="relative" alt="SELVA" src="/logo_selva_service.svg" />
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  location.pathname === link.path
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Wallet Connection */}
          <div className="hidden md:flex items-center gap-3">
            {wallet.isConnected ? (
              <div className="flex items-center gap-2">
                <div className="flex flex-col items-end text-sm">
                  <span className="font-medium text-foreground">
                    {wallet.account?.slice(0, 6)}...{wallet.account?.slice(-4)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {wallet.balance} ETH
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={disconnectWallet}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button
                onClick={connectWallet}
                disabled={isLoading}
                className="bg-gradient-to-r from-primary to-selva-forest-light hover:opacity-90 transition-opacity"
              >
                <Wallet className="h-4 w-4 mr-2" />
                {isLoading ? 'Connecting...' : 'Connect Wallet'}
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border/50 animate-slide-up">
            <nav className="flex flex-col gap-1 mb-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'px-4 py-3 rounded-lg text-sm font-medium transition-all',
                    location.pathname === link.path
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            
            {wallet.isConnected ? (
              <div className="flex items-center justify-between px-4 py-3 bg-muted rounded-lg">
                <div className="flex flex-col">
                  <span className="font-medium text-sm">
                    {wallet.account?.slice(0, 6)}...{wallet.account?.slice(-4)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {wallet.balance} ETH
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    disconnectWallet();
                    setMobileMenuOpen(false);
                  }}
                  className="text-destructive"
                >
                  Disconnect
                </Button>
              </div>
            ) : (
              <Button
                onClick={() => {
                  connectWallet();
                  setMobileMenuOpen(false);
                }}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-primary to-selva-forest-light"
              >
                <Wallet className="h-4 w-4 mr-2" />
                {isLoading ? 'Connecting...' : 'Connect Wallet'}
              </Button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
