import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { CartIcon } from './CartIcon';
import { SearchBar } from './SearchBar';
import { useAuth } from '../contexts/AuthContext';

export function Header() {
  const { user } = useAuth();

  return (
    <header className="bg-white/95 backdrop-blur-sm shadow-sm sticky top-0 z-50 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-3 md:py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 md:gap-6">
          {/* Logo */}
          <Link
            to="/"
            className="text-xl md:text-2xl font-bold bg-gradient-to-r from-teal-600 via-indigo-600 to-amber-500 bg-clip-text text-transparent whitespace-nowrap cursor-pointer"
          >
            ProtonLabs
          </Link>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl">
            <SearchBar />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-3 md:gap-4">
            {user?.role === 'customer' && <CartIcon />}
            <Button variant="ghost" asChild size="sm">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
            {!user ? (
              <>
                <Button variant="ghost" asChild size="sm">
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild size="sm" className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600">
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            ) : null}
          </div>

          {/* Mobile Cart Icon */}
          <div className="lg:hidden">
            {user?.role === 'customer' && <CartIcon />}
          </div>
        </div>
      </div>
    </header>
  );
}
