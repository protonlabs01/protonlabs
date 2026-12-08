import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Truck,
  FileText,
  CreditCard,
  Shield,
  Clock,
  ArrowRight,
  TrendingUp,
  Users,
  Package,
  Star,
  Award,
  Zap,
  MessageCircle,
  Download,
  BarChart3,
  Sparkles
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import { ProductCard } from '../components/ProductCard';
import { CartIcon } from '../components/CartIcon';
import { useAuth } from '../contexts/AuthContext';
import { productService, Product, Category } from '../services/product.service';
import { testimonialService, Testimonial } from '../services/testimonial.service';

export function HomePage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [popularProducts, setPopularProducts] = useState<Product[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCategories();
    loadPopularProducts();
    loadTestimonials();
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

  const loadTestimonials = async () => {
    try {
      const data = await testimonialService.getPublicTestimonials(true); // Get featured only
      setTestimonials(data);
    } catch (error) {
      console.error('Failed to load testimonials:', error);
      // Fallback to empty array if API fails
      setTestimonials([]);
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
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-teal-600 to-indigo-600 text-white py-2 px-4 text-center text-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span className="font-medium">Free shipping on orders above ₹5,000</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">Same-day dispatch available</span>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white shadow-md sticky top-0 z-50 border-b border-gray-200">
        {/* Top Header Row */}
        <div className="border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 py-2 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-6 text-gray-600">
                <a href="tel:+91-XXXXXXXXXX" className="flex items-center gap-2 hover:text-teal-600 transition">
                  <MessageCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">+91-XXXXXXXXXX</span>
                </a>
                <a href="mailto:support@protonlabs.com" className="hidden md:flex items-center gap-2 hover:text-teal-600 transition">
                  <span>support@protonlabs.com</span>
                </a>
              </div>
              <div className="flex items-center gap-4">
                {user ? (
                  <span className="text-gray-700">Welcome, {user.email}</span>
                ) : (
                  <>
                    <Link to="/login" className="hover:text-teal-600 transition">Login</Link>
                    <span className="text-gray-300">|</span>
                    <Link to="/register" className="hover:text-teal-600 transition font-medium">Register</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Navigation Row */}
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-8">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="relative">
                <img
                  src="/protonlabs-logo.jpg"
                  alt="ProtonLabs"
                  className="h-11 w-11 rounded-xl object-cover shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all"
                />
                <div className="absolute inset-0 rounded-xl ring-2 ring-teal-500/40 group-hover:ring-teal-500/70 transition-all"></div>
              </div>
              <div>
                <div className="text-xl font-bold text-gray-900">
                  Proton<span className="text-teal-600">Labs</span>
                </div>
                <div className="text-xs text-gray-500 -mt-1">Laboratory Supplies</div>
              </div>
            </Link>

            {/* Search Bar in Header */}
            <div className="flex-1 max-w-xl hidden lg:block">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search products, HSN, SKU..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
              </form>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" asChild className="hidden md:flex">
                <Link to="/products">
                  <Package className="w-4 h-4 mr-2" />
                  Products
                </Link>
              </Button>

              {user && (
                <Button variant="ghost" size="sm" asChild className="hidden md:flex">
                  <Link to="/dashboard">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Dashboard
                  </Link>
                </Button>
              )}

              {user?.role === 'customer' && <CartIcon />}

              {!user && (
                <Button size="sm" asChild className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white shadow-md">
                  <Link to="/register">
                    Get Started
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Category Navigation Bar */}
        <div className="border-t border-gray-100 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-6 py-3 overflow-x-auto">
              <Link to="/products" className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-teal-600 transition whitespace-nowrap">
                <span>All Categories</span>
              </Link>
              {categories.slice(0, 5).map((category) => (
                <Link
                  key={category.id}
                  to={`/products?category=${category.id}`}
                  className="text-sm text-gray-600 hover:text-teal-600 transition whitespace-nowrap"
                >
                  {category.name}
                </Link>
              ))}
              <Link to="/products" className="text-sm text-teal-600 hover:text-teal-700 font-medium whitespace-nowrap ml-auto">
                View All →
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - Enhanced with laboratory illustrations */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-700 to-indigo-700">
        {/* Animated background elements with laboratory theme */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Gradient glows */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-teal-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>

          {/* Large Laboratory Equipment Illustration - Right Side */}
          <div className="absolute right-0 top-0 w-full h-full opacity-15 pointer-events-none">
            <svg viewBox="0 0 400 500" className="w-full h-full" preserveAspectRatio="xMaxYMid meet">
              {/* Large Erlenmeyer Flask */}
              <g transform="translate(280, 80)">
                <path d="M50 10 L50 80 L20 160 L110 160 L80 80 L80 10 Z" fill="white" opacity="0.4" stroke="white" strokeWidth="1"/>
                <ellipse cx="65" cy="10" rx="15" ry="3" fill="white" opacity="0.4"/>
                <path d="M50 10 L45 5 L85 5 L80 10 Z" fill="white" opacity="0.5"/>
                {/* Liquid inside */}
                <path d="M30 140 Q50 130 70 140 L80 155 L20 155 Z" fill="white" opacity="0.3"/>
                {/* Bubbles */}
                <circle cx="50" cy="130" r="4" fill="white" opacity="0.25"/>
                <circle cx="70" cy="145" r="3" fill="white" opacity="0.25"/>
                <circle cx="40" cy="150" r="2.5" fill="white" opacity="0.25"/>
              </g>

              {/* Test Tube Rack */}
              <g transform="translate(240, 280)">
                <rect x="0" y="0" width="80" height="8" fill="white" opacity="0.3"/>
                <rect x="10" y="-40" width="8" height="45" rx="4" fill="white" opacity="0.3"/>
                <rect x="30" y="-50" width="8" height="55" rx="4" fill="white" opacity="0.3"/>
                <rect x="50" y="-45" width="8" height="50" rx="4" fill="white" opacity="0.3"/>
                <ellipse cx="14" cy="-40" rx="4" ry="2" fill="white" opacity="0.3"/>
                <ellipse cx="34" cy="-50" rx="4" ry="2" fill="white" opacity="0.3"/>
                <ellipse cx="54" cy="-45" rx="4" ry="2" fill="white" opacity="0.3"/>
                {/* Liquid in tubes */}
                <rect x="11" y="-15" width="6" height="12" fill="white" opacity="0.2"/>
                <rect x="31" y="-20" width="6" height="17" fill="white" opacity="0.2"/>
                <rect x="51" y="-18" width="6" height="15" fill="white" opacity="0.2"/>
              </g>

              {/* Microscope */}
              <g transform="translate(300, 350)">
                <ellipse cx="30" cy="60" rx="35" ry="8" fill="white" opacity="0.25"/>
                <rect x="25" y="40" width="10" height="20" fill="white" opacity="0.3"/>
                <circle cx="30" cy="35" r="12" fill="white" opacity="0.35"/>
                <path d="M30 35 L30 10" stroke="white" strokeWidth="6" opacity="0.3"/>
                <path d="M20 10 L40 10 L38 5 L22 5 Z" fill="white" opacity="0.35"/>
                <circle cx="30" cy="8" r="4" fill="white" opacity="0.4"/>
              </g>
            </svg>
          </div>

          {/* Floating Particles and Atoms - Scattered */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(15)].map((_, i) => {
              const left = Math.random() * 100;
              const top = Math.random() * 100;
              const size = 3 + Math.random() * 4;
              const delay = Math.random() * 3;
              return (
                <div
                  key={i}
                  className="absolute animate-pulse"
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                    animationDelay: `${delay}s`,
                    opacity: 0.15
                  }}
                >
                  <svg width={size * 10} height={size * 10} viewBox="0 0 20 20">
                    <circle cx="10" cy="10" r="3" fill="white"/>
                    <circle cx="10" cy="10" r="8" fill="none" stroke="white" strokeWidth="0.5" opacity="0.4"/>
                  </svg>
                </div>
              );
            })}
          </div>

          {/* Large Molecular Structure - Left Side */}
          <div className="absolute left-0 top-0 w-full h-full opacity-12 pointer-events-none">
            <svg viewBox="0 0 400 500" className="w-full h-full" preserveAspectRatio="xMinYMid meet">
              {/* Large Complex Molecule */}
              <g transform="translate(50, 150)">
                {/* Central benzene ring */}
                <circle cx="80" cy="60" r="12" fill="white" opacity="0.5"/>
                <circle cx="110" cy="75" r="12" fill="white" opacity="0.5"/>
                <circle cx="110" cy="105" r="12" fill="white" opacity="0.5"/>
                <circle cx="80" cy="120" r="12" fill="white" opacity="0.5"/>
                <circle cx="50" cy="105" r="12" fill="white" opacity="0.5"/>
                <circle cx="50" cy="75" r="12" fill="white" opacity="0.5"/>

                {/* Bonds */}
                <line x1="80" y1="60" x2="110" y2="75" stroke="white" strokeWidth="3" opacity="0.4"/>
                <line x1="110" y1="75" x2="110" y2="105" stroke="white" strokeWidth="3" opacity="0.4"/>
                <line x1="110" y1="105" x2="80" y2="120" stroke="white" strokeWidth="3" opacity="0.4"/>
                <line x1="80" y1="120" x2="50" y2="105" stroke="white" strokeWidth="3" opacity="0.4"/>
                <line x1="50" y1="105" x2="50" y2="75" stroke="white" strokeWidth="3" opacity="0.4"/>
                <line x1="50" y1="75" x2="80" y2="60" stroke="white" strokeWidth="3" opacity="0.4"/>

                {/* Side chains */}
                <circle cx="140" cy="90" r="10" fill="white" opacity="0.4"/>
                <line x1="110" y1="90" x2="140" y2="90" stroke="white" strokeWidth="2.5" opacity="0.35"/>

                <circle cx="20" cy="90" r="10" fill="white" opacity="0.4"/>
                <line x1="50" y1="90" x2="20" y2="90" stroke="white" strokeWidth="2.5" opacity="0.35"/>

                <circle cx="80" cy="30" r="10" fill="white" opacity="0.4"/>
                <line x1="80" y1="60" x2="80" y2="30" stroke="white" strokeWidth="2.5" opacity="0.35"/>

                {/* Additional complex structure */}
                <circle cx="80" cy="150" r="10" fill="white" opacity="0.4"/>
                <line x1="80" y1="120" x2="80" y2="150" stroke="white" strokeWidth="2.5" opacity="0.35"/>

                <circle cx="100" cy="165" r="8" fill="white" opacity="0.35"/>
                <line x1="80" y1="150" x2="100" y2="165" stroke="white" strokeWidth="2" opacity="0.3"/>

                <circle cx="60" cy="165" r="8" fill="white" opacity="0.35"/>
                <line x1="80" y1="150" x2="60" y2="165" stroke="white" strokeWidth="2" opacity="0.3"/>
              </g>

              {/* Chemical Formula Display */}
              <g transform="translate(40, 320)" opacity="0.2">
                <text x="0" y="0" fill="white" fontSize="24" fontFamily="monospace" fontWeight="bold">H₂SO₄</text>
                <text x="0" y="30" fill="white" fontSize="20" fontFamily="monospace">NaOH</text>
                <text x="0" y="55" fill="white" fontSize="22" fontFamily="monospace">C₆H₁₂O₆</text>
              </g>
            </svg>
          </div>

          {/* Floating Hexagon Pattern */}
          <div className="absolute right-20 bottom-20 w-64 h-64 opacity-8">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {[...Array(6)].map((_, i) => {
                const x = (i % 3) * 35 + 10;
                const y = Math.floor(i / 3) * 35 + 10;
                return (
                  <g key={i} transform={`translate(${x}, ${y})`}>
                    <polygon
                      points="10,0 20,5 20,15 10,20 0,15 0,5"
                      fill="none"
                      stroke="white"
                      strokeWidth="1"
                      opacity="0.4"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* DNA Helix Pattern - Bottom Left */}
          <div className="absolute left-0 bottom-0 w-96 h-48 opacity-10">
            <svg viewBox="0 0 200 100" className="w-full h-full" preserveAspectRatio="none">
              <path d="M0,30 Q50,10 100,30 T200,30" stroke="white" strokeWidth="3" fill="none"/>
              <path d="M0,70 Q50,90 100,70 T200,70" stroke="white" strokeWidth="3" fill="none"/>
              {[...Array(10)].map((_, i) => (
                <line
                  key={i}
                  x1={i * 20 + 10}
                  y1={30 + Math.sin(i * 0.5) * 10}
                  x2={i * 20 + 10}
                  y2={70 - Math.sin(i * 0.5) * 10}
                  stroke="white"
                  strokeWidth="1.5"
                  opacity="0.5"
                />
              ))}
            </svg>
          </div>

          {/* Grid Pattern Overlay */}
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px),
                             linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="text-center">
            {/* Trust Badge with Icon */}
            <div className="inline-flex items-center gap-2 mb-4 md:mb-6 bg-white/10 backdrop-blur-md rounded-full px-4 md:px-6 py-2 md:py-3 border border-white/20 mx-4">
              <Award className="w-4 h-4 md:w-5 md:h-5 text-amber-300" />
              <span className="text-white font-medium text-sm md:text-base">Trusted by 500+ Labs & Hospitals</span>
              <div className="hidden sm:flex -space-x-1">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 border-2 border-white"></div>
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 border-2 border-white"></div>
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 border-2 border-white"></div>
              </div>
            </div>

            {/* Main Heading - Enhanced typography */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-4 md:mb-6 leading-tight px-4">
              Premium Laboratory
              <br />
              <span className="bg-gradient-to-r from-amber-200 via-orange-200 to-white bg-clip-text text-transparent">
                Supplies & Chemicals
              </span>
            </h1>

            {/* Subheading with better spacing */}
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-teal-50 mb-8 md:mb-12 max-w-3xl mx-auto leading-relaxed px-4">
              GST-compliant invoicing • Credit accounts • Same-day shipping
            </p>

            {/* Enhanced Search Bar with suggestions */}
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto mb-8 md:mb-10 px-4">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400 rounded-xl md:rounded-2xl blur opacity-25 group-hover:opacity-40 transition"></div>
                <div className="relative bg-white rounded-xl md:rounded-2xl shadow-2xl p-1.5 md:p-2">
                  <div className="flex items-center gap-2">
                    <Search className="ml-3 md:ml-4 text-gray-400 w-5 h-5 md:w-6 md:h-6 flex-shrink-0" />
                    <Input
                      type="text"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 border-0 text-lg px-2 py-4 focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                    <Button
                      type="submit"
                      size="lg"
                      className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 px-8 rounded-xl"
                    >
                      Search
                    </Button>
                  </div>
                </div>
              </div>
              <p className="text-sm text-teal-100 mt-3">Popular: Ethanol, Sodium Hydroxide, pH Buffers, Laboratory Glassware</p>
            </form>

            {/* CTA Buttons - Enhanced with icons */}
            <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 md:gap-4 mb-12 md:mb-16 px-4">
              <Button size="lg" asChild className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 shadow-xl text-white px-6 md:px-8 text-sm md:text-base w-full sm:w-auto">
                <Link to="/products">
                  <Package className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                  <span className="hidden sm:inline">Browse 10,000+ Products</span>
                  <span className="sm:hidden">Browse Products</span>
                  <ArrowRight className="ml-2 w-3 h-3 md:w-4 md:h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="bg-white/95 text-teal-700 border-2 border-white hover:bg-white backdrop-blur-sm text-sm md:text-base px-6 md:px-8 w-full sm:w-auto">
                <Link to="/register">
                  <CreditCard className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                  <span>Request Credit Account</span>
                </Link>
              </Button>
            </div>

            {/* Animated Trust Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto px-4">
              {[
                { value: '10,000+', label: 'Products', icon: Package },
                { value: '500+', label: 'Customers', icon: Users },
                { value: '24/7', label: 'Support', icon: MessageCircle },
                { value: '98%', label: 'Satisfaction', icon: Star }
              ].map((stat, index) => (
                <div key={index} className="text-center group">
                  <div className="inline-flex items-center justify-center w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-full mb-2 md:mb-3 group-hover:bg-white/20 transition">
                    <stat.icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-xs md:text-sm text-teal-100">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </section>

      {/* Quick Actions Bar - New Section */}
      <section className="py-6 md:py-8 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {[
              { icon: Zap, label: 'Quick Order', desc: 'Bulk upload CSV', link: '/bulk-order' },
              { icon: Download, label: 'Product Catalog', desc: 'Download PDF', link: '#' },
              { icon: FileText, label: 'SDS Sheets', desc: 'Safety documents', link: '#' },
              { icon: BarChart3, label: 'Order History', desc: 'Track & reorder', link: '/dashboard' }
            ].map((action, index) => (
              <Link
                key={index}
                to={action.link}
                className="flex items-center gap-3 md:gap-4 p-3 md:p-4 bg-white rounded-lg md:rounded-xl hover:shadow-md transition-all group border border-gray-200 hover:border-teal-300"
              >
                <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform flex-shrink-0">
                  <action.icon className="w-5 h-5 md:w-6 md:h-6 text-teal-600" />
                </div>
                <div>
                  <div className="font-semibold text-sm md:text-base text-gray-900 group-hover:text-teal-600 transition">{action.label}</div>
                  <div className="text-xs text-gray-500">{action.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Industry Solutions - Horizontal Banner Style */}
      <section className="py-8 md:py-12 bg-gradient-to-r from-teal-600 to-indigo-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-6 md:gap-8 items-center">
            <div className="text-white">
              <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4">Specialized Solutions for Every Lab</h2>
              <p className="text-teal-50 mb-4 md:mb-6 text-base md:text-lg">
                Whether you're running cutting-edge research or clinical diagnostics, we provide tailored product selections and expert support.
              </p>
              <div className="flex flex-wrap gap-2 md:gap-3">
                <Badge className="bg-white/20 text-white border-0 hover:bg-white/30 text-xs md:text-sm">Research Labs</Badge>
                <Badge className="bg-white/20 text-white border-0 hover:bg-white/30 text-xs md:text-sm">Clinical Diagnostics</Badge>
                <Badge className="bg-white/20 text-white border-0 hover:bg-white/30 text-xs md:text-sm">Academic Institutions</Badge>
                <Badge className="bg-white/20 text-white border-0 hover:bg-white/30 text-xs md:text-sm">Industrial R&D</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg md:rounded-xl p-4 md:p-6 border border-white/20">
                <div className="text-3xl md:text-4xl mb-2 md:mb-3">🔬</div>
                <div className="text-white font-semibold mb-1 md:mb-2 text-sm md:text-base">Research Labs</div>
                <div className="text-xs md:text-sm text-teal-100">High-purity chemicals & custom synthesis</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg md:rounded-xl p-4 md:p-6 border border-white/20">
                <div className="text-3xl md:text-4xl mb-2 md:mb-3">🏥</div>
                <div className="text-white font-semibold mb-1 md:mb-2 text-sm md:text-base">Clinical Labs</div>
                <div className="text-xs md:text-sm text-teal-100">FDA-approved diagnostic reagents</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4">Shop by Category</h2>
            <p className="text-base md:text-lg text-gray-600">Browse our extensive range of laboratory supplies</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className="group"
              >
                <Card className="hover:shadow-xl hover:border-teal-500 transition-all duration-300 hover:scale-[1.02] h-full">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform flex-shrink-0">
                        <Package className="w-7 h-7 text-teal-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-teal-600 transition">
                          {category.name}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Explore products</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all flex-shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button size="lg" variant="outline" asChild className="border-2 border-teal-600 text-teal-700 hover:bg-teal-50">
              <Link to="/products">
                View All Categories
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Popular Products - Enhanced */}
      {popularProducts.length > 0 && (
        <section className="py-12 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 md:mb-12 gap-4">
              <div>
                <div className="inline-flex items-center gap-2 mb-2 md:mb-3">
                  <Sparkles className="w-5 h-5 md:w-6 md:h-6 text-amber-500" />
                  <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 text-xs md:text-sm">Best Sellers</Badge>
                </div>
                <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-1 md:mb-2">Popular Products</h2>
                <p className="text-base md:text-xl text-gray-600">Most ordered items this month</p>
              </div>
              <Button variant="outline" asChild className="hidden md:flex border-2 border-teal-600 text-teal-700 hover:bg-teal-50">
                <Link to="/products">
                  View All Products
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {popularProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="text-center mt-10 md:hidden">
              <Button variant="outline" asChild className="border-2 border-teal-600 text-teal-700 hover:bg-teal-50">
                <Link to="/products">View All Products</Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Customer Testimonials - New Section */}
      <section className="py-12 md:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 md:mb-16">
            <Badge className="mb-3 md:mb-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs md:text-sm">Customer Success</Badge>
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4">Trusted by Leading Organizations</h2>
            <p className="text-base md:text-xl text-gray-600">Real results from real customers</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {testimonials.length > 0 ? testimonials.slice(0, 3).map((testimonial) => (
              <Card key={testimonial.id} className="relative overflow-hidden hover:shadow-xl transition-all group">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-teal-500 to-indigo-500"></div>
                <CardContent className="p-8">
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-gray-700 mb-6 italic">"{testimonial.testimonial_text}"</p>
                  <div className="flex items-center gap-4 mb-4">
                    {testimonial.photo_url ? (
                      <img
                        src={testimonial.photo_url}
                        alt={testimonial.customer_name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                        {testimonial.customer_name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <div className="font-semibold text-gray-900">{testimonial.customer_name}</div>
                      {testimonial.role && <div className="text-sm text-gray-600">{testimonial.role}</div>}
                      <div className="text-sm text-gray-500">{testimonial.company_name}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              // Fallback to default testimonials if none in database
              [
                {
                  quote: "ProtonLabs has streamlined our procurement process. Same-day delivery and credit terms are game-changers.",
                  author: "Dr. Priya Sharma",
                  role: "Lab Director",
                  org: "AIIMS Research Center"
                },
                {
                  quote: "Outstanding product quality and technical support. Their HSN-compliant invoicing saves us hours of accounting work.",
                  author: "Rajesh Kumar",
                  role: "Purchase Manager",
                  org: "Apollo Hospitals"
                },
                {
                  quote: "The bulk ordering system and dedicated account manager make managing our lab supplies effortless.",
                  author: "Prof. Anil Desai",
                  role: "Department Head",
                  org: "IIT Mumbai"
                }
              ].map((testimonial, index) => (
                <Card key={index} className="relative overflow-hidden hover:shadow-xl transition-all group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-teal-500 to-indigo-500"></div>
                  <CardContent className="p-8">
                    <div className="flex gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-gray-700 mb-6 italic">"{testimonial.quote}"</p>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                        {testimonial.author.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{testimonial.author}</div>
                        <div className="text-sm text-gray-600">{testimonial.role}</div>
                        <div className="text-sm text-gray-500">{testimonial.org}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Why Choose Us - Enhanced with better visuals */}
      <section className="py-12 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4">Why Choose ProtonLabs</h2>
            <p className="text-base md:text-xl text-gray-600">Your trusted partner for laboratory supplies</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
            {[
              {
                icon: FileText,
                title: 'GST Compliant Invoicing',
                desc: 'Automatic GST-compliant invoices with proper HSN codes, CGST/SGST breakdown for seamless accounting.',
                borderColor: '#0d9488',
                bgColor: 'bg-teal-100',
                iconColor: 'text-teal-600'
              },
              {
                icon: CreditCard,
                title: 'Flexible Credit Terms',
                desc: 'Net 15/30/45 payment options for approved organizations. Focus on research, not paperwork.',
                borderColor: '#4f46e5',
                bgColor: 'bg-indigo-100',
                iconColor: 'text-indigo-600'
              },
              {
                icon: Truck,
                title: 'Fast & Reliable Delivery',
                desc: 'Same-day dispatch for in-stock items. Track orders in real-time with 24/7 customer support.',
                borderColor: '#059669',
                bgColor: 'bg-emerald-100',
                iconColor: 'text-emerald-600'
              },
              {
                icon: Shield,
                title: 'Quality Assurance',
                desc: 'All products from verified manufacturers. Certificates of Analysis (CoA) available on request.',
                borderColor: '#9333ea',
                bgColor: 'bg-purple-100',
                iconColor: 'text-purple-600'
              },
              {
                icon: TrendingUp,
                title: 'Bulk Order Benefits',
                desc: 'Special pricing for bulk orders. CSV import for quick ordering. Dedicated account manager.',
                borderColor: '#f97316',
                bgColor: 'bg-orange-100',
                iconColor: 'text-orange-600'
              },
              {
                icon: Clock,
                title: 'Quick Reordering',
                desc: 'Save favorite products. Reorder from past orders with one click. Order templates available.',
                borderColor: '#ec4899',
                bgColor: 'bg-pink-100',
                iconColor: 'text-pink-600'
              }
            ].map((feature, index) => (
              <Card key={index} className="relative overflow-hidden hover:shadow-xl transition-all group border-t-4 h-full" style={{ borderTopColor: feature.borderColor }}>
                <CardContent className="p-4 md:p-6 flex flex-col h-full">
                  <div className={`w-12 h-12 md:w-14 md:h-14 ${feature.bgColor} rounded-lg md:rounded-xl flex items-center justify-center mb-3 md:mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-6 h-6 md:w-7 md:h-7 ${feature.iconColor}`} />
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed flex-grow">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Compliance & Trust Bar - Integrated */}
      <section className="py-6 md:py-8 bg-white border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row flex-wrap items-center justify-between gap-4 md:gap-6">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 md:w-10 md:h-10 text-teal-600" />
              <div>
                <div className="font-bold text-gray-900 text-sm md:text-base">Certified & Compliant</div>
                <div className="text-xs md:text-sm text-gray-600">Trusted by 500+ organizations</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6 text-xs md:text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                <span>ISO 9001 Certified</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                <span>GST Registered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                <span>Drug License</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>CDSCO Approved</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span>MSDS Available</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Credit Account CTA - Split Layout */}
      <section className="py-12 md:py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
            {/* Left Side - Content */}
            <div className="text-white">
              <div className="inline-flex items-center gap-2 bg-teal-500/20 rounded-full px-3 md:px-4 py-1.5 md:py-2 mb-4 md:mb-6">
                <CreditCard className="w-4 h-4 md:w-5 md:h-5 text-teal-400" />
                <span className="text-teal-400 font-medium text-xs md:text-sm">Credit Account Benefits</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 md:mb-4">
                Flexible Payment Terms for Your Organization
              </h2>
              <p className="text-gray-300 text-base md:text-lg mb-6 md:mb-8">
                Focus on your research while we handle the paperwork. Get approved credit terms and streamline your procurement.
              </p>

              <div className="space-y-2.5 md:space-y-3 mb-6 md:mb-8">
                {[
                  { text: 'Net 15/30/45 payment terms', icon: Clock },
                  { text: 'Dedicated account manager', icon: Users },
                  { text: 'Special bulk pricing', icon: TrendingUp },
                  { text: 'Quick approval process', icon: Zap }
                ].map((benefit, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-7 h-7 md:w-8 md:h-8 bg-teal-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <benefit.icon className="w-3.5 h-3.5 md:w-4 md:h-4 text-teal-400" />
                    </div>
                    <span className="text-gray-200 text-sm md:text-base">{benefit.text}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                <Button size="lg" asChild className="bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white shadow-xl">
                  <Link to="/register">
                    Apply Now
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-2 border-teal-500 text-teal-400 hover:bg-teal-500/10 hover:border-teal-400">
                  <Link to="/contact">
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Contact Sales
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right Side - Stats Card */}
            <div className="relative">
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl md:rounded-2xl p-6 md:p-8 border border-gray-700">
                <div className="mb-6">
                  <div className="text-xs md:text-sm text-gray-400 mb-2">Average Approval Time</div>
                  <div className="text-3xl md:text-4xl font-bold text-white mb-1">24 Hours</div>
                  <div className="text-xs md:text-sm text-teal-400">For verified organizations</div>
                </div>

                <div className="grid grid-cols-2 gap-3 md:gap-4 pt-6 border-t border-gray-700">
                  <div>
                    <div className="text-2xl font-bold text-white mb-1">500+</div>
                    <div className="text-xs text-gray-400">Organizations Trust Us</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white mb-1">₹50L+</div>
                    <div className="text-xs text-gray-400">Credit Limits Available</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white mb-1">Net 45</div>
                    <div className="text-xs text-gray-400">Payment Terms</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white mb-1">100%</div>
                    <div className="text-xs text-gray-400">GST Compliant</div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-gray-700">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-indigo-500 border-2 border-gray-900"></div>
                      ))}
                    </div>
                    <div className="text-sm text-gray-400">Join 500+ satisfied customers</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer - Enhanced */}
      <footer className="bg-gray-900 text-gray-300 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-8 md:mb-12">
            <div className="sm:col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 mb-3 md:mb-4">
                <div className="relative">
                  <img
                    src="/protonlabs-logo.jpg"
                    alt="ProtonLabs"
                    className="h-14 w-14 rounded-xl object-cover shadow-lg"
                  />
                  <div className="absolute inset-0 rounded-xl ring-2 ring-teal-500/40"></div>
                </div>
                <div>
                  <h3 className="text-white text-xl md:text-2xl font-bold">
                    Proton<span className="text-teal-400">Labs</span>
                  </h3>
                  <p className="text-xs text-gray-500">Laboratory Supplies</p>
                </div>
              </div>
              <p className="text-gray-400 mb-4 text-sm md:text-base">
                Your trusted partner for laboratory supplies and chemicals across India.
              </p>
              <div className="flex gap-3">
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-teal-600 transition cursor-pointer">
                  <span className="text-sm">Li</span>
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-teal-600 transition cursor-pointer">
                  <span className="text-sm">Tw</span>
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-teal-600 transition cursor-pointer">
                  <span className="text-sm">Fb</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3 md:mb-4 text-base md:text-lg">Products</h4>
              <ul className="space-y-2 md:space-y-3 text-sm">
                <li><Link to="/products" className="hover:text-teal-400 transition">Browse All</Link></li>
                <li><Link to="/products?category=1" className="hover:text-teal-400 transition">Chemicals</Link></li>
                <li><Link to="/products?category=2" className="hover:text-teal-400 transition">Laboratory Equipment</Link></li>
                <li><Link to="/products?category=3" className="hover:text-teal-400 transition">Safety Supplies</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3 md:mb-4 text-base md:text-lg">Company</h4>
              <ul className="space-y-2 md:space-y-3 text-sm">
                <li><Link to="/about" className="hover:text-teal-400 transition">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-teal-400 transition">Contact</Link></li>
                <li><Link to="/register" className="hover:text-teal-400 transition">Create Account</Link></li>
                <li><Link to="/login" className="hover:text-teal-400 transition">Login</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3 md:mb-4 text-base md:text-lg">Contact</h4>
              <ul className="space-y-2 md:space-y-3 text-sm">
                <li className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-teal-400" />
                  <span>24/7 Support</span>
                </li>
                <li><a href="tel:+91-XXXXXXXXXX" className="hover:text-teal-400 transition">+91-XXXXXXXXXX</a></li>
                <li><a href="mailto:support@protonlabs.com" className="hover:text-teal-400 transition">support@protonlabs.com</a></li>
                <li className="text-gray-500 text-xs">Monday - Saturday<br />9:00 AM - 6:00 PM IST</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6 md:pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-3 md:gap-4">
              <p className="text-xs md:text-sm text-gray-400">&copy; 2024 ProtonLabs. All rights reserved.</p>
              <div className="flex flex-wrap justify-center gap-4 md:gap-6 text-xs md:text-sm">
                <Link to="/privacy" className="hover:text-teal-400 transition">Privacy Policy</Link>
                <Link to="/terms" className="hover:text-teal-400 transition">Terms of Service</Link>
                <Link to="/shipping" className="hover:text-teal-400 transition">Shipping Policy</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
