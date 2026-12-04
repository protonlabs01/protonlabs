import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Truck,
  FileText,
  CreditCard,
  Shield,
  Clock,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Users,
  Package
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import { ProductCard } from '../components/ProductCard';
import { CartIcon } from '../components/CartIcon';
import { useAuth } from '../contexts/AuthContext';
import { productService, Product, Category } from '../services/product.service';

export function HomePage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [popularProducts, setPopularProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCategories();
    loadPopularProducts();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await productService.listCategories();
      setCategories(response.categories.slice(0, 6));
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const loadPopularProducts = async () => {
    try {
      const response = await productService.listProducts(1, 8);
      setPopularProducts(response.products);
    } catch (error) {
      console.error('Failed to load products:', error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm shadow-sm sticky top-0 z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-teal-600 via-indigo-600 to-amber-400 bg-clip-text text-transparent">
              ProtonLabs
            </Link>
            <div className="flex items-center gap-4">
              {user?.role === 'customer' && <CartIcon />}
              <Button variant="ghost" asChild>
                <Link to="/products">Browse Products</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link to="/dashboard">Dashboard</Link>
              </Button>
              {user ? (
                <Button variant="outline" asChild>
                  <Link to="/dashboard">Account</Link>
                </Button>
              ) : (
                <>
                  <Button variant="ghost" asChild>
                    <Link to="/login">Login</Link>
                  </Button>
                  <Button asChild className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white shadow-lg">
                    <Link to="/register">Get Started</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - Teal to Indigo Gradient */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-700 to-indigo-700">
        {/* Decorative background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/30 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-20 sm:px-6 lg:px-8 lg:py-32">
          <div className="text-center">
            {/* Coral Badge */}
            <Badge className="mb-6 bg-amber-400 hover:bg-amber-500 text-white border-0 shadow-lg px-4 py-2 text-sm">
              🎓 Trusted by 500+ Labs & Hospitals
            </Badge>

            {/* Main Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Laboratory Supplies for
              <br />
              <span className="bg-gradient-to-r from-amber-200 via-orange-200 to-white bg-clip-text text-transparent">
                Research Excellence
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-xl text-teal-50 mb-10 max-w-3xl mx-auto leading-relaxed">
              Premium quality chemicals, reagents, and lab equipment with GST-compliant invoicing,
              credit accounts, and same-day shipping across India.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search by product name, HSN code, or SKU..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-32 py-6 text-lg rounded-xl shadow-2xl border-0 bg-white"
                />
                <Button
                  type="submit"
                  size="lg"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600"
                >
                  Search
                </Button>
              </div>
            </form>

            {/* CTA Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              <Button size="lg" asChild className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 shadow-xl text-white px-8">
                <Link to="/products">
                  Browse 10,000+ Products
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="bg-white/95 text-teal-700 border-2 border-white hover:bg-white backdrop-blur-sm">
                <Link to="/register">Request Credit Account</Link>
              </Button>
            </div>

            {/* Trust Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-1">10,000+</div>
                <div className="text-sm text-teal-100">Products</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-1">500+</div>
                <div className="text-sm text-teal-100">Customers</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-1">24/7</div>
                <div className="text-sm text-teal-100">Support</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-1">Same Day</div>
                <div className="text-sm text-teal-100">Shipping</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories - White Background with Teal Accents */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop by Category</h2>
            <p className="text-lg text-gray-600">Browse our extensive range of laboratory supplies</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className="group"
              >
                <Card className="hover:shadow-xl hover:border-teal-500 transition-all duration-300 hover:scale-[1.02]">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Package className="w-8 h-8 text-teal-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-teal-600 transition-colors">
                          {category.name}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          Explore products
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button variant="outline" size="lg" asChild className="border-2 border-teal-600 text-teal-700 hover:bg-teal-50">
              <Link to="/products">View All Categories</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Popular Products */}
      {popularProducts.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Popular Products</h2>
                <p className="text-lg text-gray-600">Best-selling items this month</p>
              </div>
              <Button variant="outline" asChild className="border-2 border-teal-600 text-teal-700 hover:bg-teal-50">
                <Link to="/products">View All Products</Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us - Colorful Cards */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose ProtonLabs</h2>
            <p className="text-lg text-gray-600">Your trusted partner for laboratory supplies</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Teal Feature */}
            <Card className="border-t-4 border-t-teal-600 hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-teal-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">GST Compliant Invoicing</h3>
                <p className="text-gray-600">
                  Automatic GST-compliant invoices with proper HSN codes, CGST/SGST breakdown for seamless accounting.
                </p>
              </CardContent>
            </Card>

            {/* Indigo Feature */}
            <Card className="border-t-4 border-t-indigo-600 hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <CreditCard className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Credit Account Options</h3>
                <p className="text-gray-600">
                  Flexible payment terms (Net 15/30/45) for approved organizations. Focus on research, not paperwork.
                </p>
              </CardContent>
            </Card>

            {/* Green Feature */}
            <Card className="border-t-4 border-t-emerald-600 hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                  <Truck className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Fast Delivery & Support</h3>
                <p className="text-gray-600">
                  Same-day dispatch for in-stock items. Track your orders in real-time with 24/7 customer support.
                </p>
              </CardContent>
            </Card>

            {/* Purple Feature */}
            <Card className="border-t-4 border-t-purple-600 hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Quality Assurance</h3>
                <p className="text-gray-600">
                  All products from verified manufacturers. Certificates of Analysis (CoA) available on request.
                </p>
              </CardContent>
            </Card>

            {/* Orange Feature */}
            <Card className="border-t-4 border-t-orange-600 hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Bulk Ordering</h3>
                <p className="text-gray-600">
                  Special pricing for bulk orders. CSV import for quick ordering. Dedicated account manager for large clients.
                </p>
              </CardContent>
            </Card>

            {/* Pink Feature */}
            <Card className="border-t-4 border-t-orange-500 hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-orange-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Quick Reordering</h3>
                <p className="text-gray-600">
                  Save favorite products. Reorder from past orders with one click. Order templates for recurring purchases.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Credit Account CTA - Coral/Rose Gradient */}
      <section className="py-16 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 md:p-12 border border-white/20">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Open a Credit Account?
            </h2>
            <p className="text-xl text-amber-50 mb-8">
              Get flexible payment terms and streamline your procurement process
            </p>
            <ul className="text-left max-w-2xl mx-auto mb-8 space-y-3">
              {[
                'Net 15/30/45 payment terms based on your needs',
                'GST-compliant invoices for easy accounting',
                'Dedicated account manager',
                'Special pricing for bulk orders',
                'Quick approval for verified organizations'
              ].map((benefit, index) => (
                <li key={index} className="flex items-start gap-3 text-white">
                  <CheckCircle2 className="w-6 h-6 text-amber-200 flex-shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <Button size="lg" asChild className="bg-white text-amber-600 hover:bg-amber-50 shadow-xl px-8">
              <Link to="/register">
                Apply for Credit Account
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-white text-lg font-bold mb-4 bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">ProtonLabs</h3>
              <p className="text-sm text-gray-400">
                Your trusted partner for laboratory supplies and chemicals.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/products" className="hover:text-teal-400 transition-colors">Browse Products</Link></li>
                <li><Link to="/register" className="hover:text-teal-400 transition-colors">Create Account</Link></li>
                <li><Link to="/login" className="hover:text-teal-400 transition-colors">Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/contact" className="hover:text-teal-400 transition-colors">Contact Us</Link></li>
                <li><a href="tel:+91-XXXXXXXXXX" className="hover:text-teal-400 transition-colors">+91-XXXXXXXXXX</a></li>
                <li><a href="mailto:support@protonlabs.com" className="hover:text-teal-400 transition-colors">support@protonlabs.com</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Business Hours</h4>
              <ul className="space-y-2 text-sm">
                <li>Monday - Saturday</li>
                <li>9:00 AM - 6:00 PM IST</li>
                <li className="text-gray-500">Sunday: Closed</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2024 ProtonLabs. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
