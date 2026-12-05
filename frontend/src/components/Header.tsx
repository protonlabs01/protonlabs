import { Link } from 'react-router-dom';
import { ShoppingBag, Package, Heart, User } from 'lucide-react';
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
            className="flex items-center gap-2 cursor-pointer"
          >
            <img
              src="/protonlabs-logo.jpg"
              alt="ProtonLabs"
              className="h-10 w-10 rounded-lg object-cover ring-2 ring-teal-500/30 hover:ring-teal-500/50 transition-all"
            />
            <span className="hidden sm:block text-xl md:text-2xl font-bold bg-gradient-to-r from-teal-600 via-indigo-600 to-amber-500 bg-clip-text text-transparent whitespace-nowrap">
              ProtonLabs
            </span>
          </Link>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl">
            <SearchBar />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-2">
            {user?.role === 'customer' ? (
              <>
                {/* Navigation Links */}
                <Button variant="ghost" asChild size="sm" className="text-gray-700 hover:text-teal-600">
                  <Link to="/products" className="flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4" />
                    <span>Products</span>
                  </Link>
                </Button>
                <Button variant="ghost" asChild size="sm" className="text-gray-700 hover:text-teal-600">
                  <Link to="/orders" className="flex items-center gap-1.5">
                    <Package className="w-4 h-4" />
                    <span>Orders</span>
                  </Link>
                </Button>
                <Button variant="ghost" asChild size="sm" className="text-gray-700 hover:text-teal-600">
                  <Link to="/favorites" className="flex items-center gap-1.5">
                    <Heart className="w-4 h-4" />
                    <span>Favorites</span>
                  </Link>
                </Button>

                {/* Divider */}
                <div className="h-6 w-px bg-gray-300 mx-1"></div>

                {/* Cart & User Actions */}
                <CartIcon />
                <Button variant="ghost" asChild size="sm" className="text-gray-700 hover:text-indigo-600">
                  <Link to="/dashboard" className="flex items-center gap-1.5">
                    <User className="w-4 h-4" />
                    <span>Account</span>
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild size="sm">
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild size="sm" className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600">
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            )}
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
