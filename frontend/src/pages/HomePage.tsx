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

      {/* Hero Section - Enhanced with better visual hierarchy */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-700 to-indigo-700">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-teal-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="text-center">
            {/* Trust Badge with Icon */}
            <div className="inline-flex items-center gap-2 mb-6 bg-white/10 backdrop-blur-md rounded-full px-6 py-3 border border-white/20">
              <Award className="w-5 h-5 text-amber-300" />
              <span className="text-white font-medium">Trusted by 500+ Labs & Hospitals</span>
              <div className="flex -space-x-1">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 border-2 border-white"></div>
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 border-2 border-white"></div>
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 border-2 border-white"></div>
              </div>
            </div>

            {/* Main Heading - Enhanced typography */}
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Premium Laboratory
              <br />
              <span className="bg-gradient-to-r from-amber-200 via-orange-200 to-white bg-clip-text text-transparent">
                Supplies & Chemicals
              </span>
            </h1>

            {/* Subheading with better spacing */}
            <p className="text-xl md:text-2xl text-teal-50 mb-12 max-w-3xl mx-auto leading-relaxed">
              GST-compliant invoicing • Credit accounts • Same-day shipping
            </p>

            {/* Enhanced Search Bar with suggestions */}
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto mb-10">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400 rounded-2xl blur opacity-25 group-hover:opacity-40 transition"></div>
                <div className="relative bg-white rounded-2xl shadow-2xl p-2">
                  <div className="flex items-center gap-2">
                    <Search className="ml-4 text-gray-400 w-6 h-6 flex-shrink-0" />
                    <Input
                      type="text"
                      placeholder="Search by product name, HSN code, CAS number, or SKU..."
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
            <div className="flex flex-wrap justify-center gap-4 mb-16">
              <Button size="lg" asChild className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 shadow-xl text-white px-8 text-base">
                <Link to="/products">
                  <Package className="w-5 h-5 mr-2" />
                  Browse 10,000+ Products
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="bg-white/95 text-teal-700 border-2 border-white hover:bg-white backdrop-blur-sm text-base px-8">
                <Link to="/register">
                  <CreditCard className="w-5 h-5 mr-2" />
                  Request Credit Account
                </Link>
              </Button>
            </div>

            {/* Animated Trust Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {[
                { value: '10,000+', label: 'Products', icon: Package },
                { value: '500+', label: 'Customers', icon: Users },
                { value: '24/7', label: 'Support', icon: MessageCircle },
                { value: '98%', label: 'Satisfaction', icon: Star }
              ].map((stat, index) => (
                <div key={index} className="text-center group">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-white/10 rounded-full mb-3 group-hover:bg-white/20 transition">
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-sm text-teal-100">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" className="w-full h-16 fill-white">
            <path d="M0,64L80,69.3C160,75,320,85,480,80C640,75,800,53,960,48C1120,43,1280,53,1360,58.7L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z"></path>
          </svg>
        </div>
      </section>

      {/* Quick Actions Bar - New Section */}
      <section className="py-8 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Zap, label: 'Quick Order', desc: 'Bulk upload CSV', link: '/bulk-order' },
              { icon: Download, label: 'Product Catalog', desc: 'Download PDF', link: '#' },
              { icon: FileText, label: 'SDS Sheets', desc: 'Safety documents', link: '#' },
              { icon: BarChart3, label: 'Order History', desc: 'Track & reorder', link: '/dashboard' }
            ].map((action, index) => (
              <Link
                key={index}
                to={action.link}
                className="flex items-center gap-4 p-4 bg-white rounded-xl hover:shadow-md transition-all group border border-gray-200 hover:border-teal-300"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <action.icon className="w-6 h-6 text-teal-600" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 group-hover:text-teal-600 transition">{action.label}</div>
                  <div className="text-xs text-gray-500">{action.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Industry Solutions - New Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-gradient-to-r from-teal-600 to-indigo-600 text-white">Solutions by Industry</Badge>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Tailored for Your Needs</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Specialized product selections and support for different research sectors
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {[
              {
                title: 'Research Laboratories',
                desc: 'High-purity chemicals and reagents for academic and industrial research',
                features: ['Pure grade chemicals', 'Custom synthesis', 'Analytical standards', 'Research support'],
                image: '🔬',
                color: 'from-teal-500 to-teal-600'
              },
              {
                title: 'Clinical & Diagnostic Labs',
                desc: 'FDA-approved reagents and equipment for medical diagnostics',
                features: ['Diagnostic kits', 'Quality control', 'Compliance docs', 'Technical training'],
                image: '🏥',
                color: 'from-indigo-500 to-indigo-600'
              }
            ].map((solution, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-2xl transition-all border-2 hover:border-teal-300 group">
                <div className={`h-2 bg-gradient-to-r ${solution.color}`}></div>
                <CardContent className="p-8">
                  <div className="text-6xl mb-4">{solution.image}</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-teal-600 transition">{solution.title}</h3>
                  <p className="text-gray-600 mb-6">{solution.desc}</p>
                  <ul className="space-y-2 mb-6">
                    {solution.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-gray-700">
                        <CheckCircle2 className="w-5 h-5 text-teal-500 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button variant="outline" className="w-full border-2 border-teal-600 text-teal-700 hover:bg-teal-50">
                    Explore Solutions
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Categories - Redesigned */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Shop by Category</h2>
            <p className="text-xl text-gray-600">Browse our extensive range of laboratory supplies</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className="group"
              >
                <Card className="text-center hover:shadow-xl hover:scale-105 transition-all duration-300 border-2 hover:border-teal-400">
                  <CardContent className="p-6">
                    <div className="w-16 h-16 mx-auto bg-gradient-to-br from-teal-100 to-indigo-100 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Package className="w-8 h-8 text-teal-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-teal-600 transition text-sm">
                      {category.name}
                    </h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <div className="text-center mt-10">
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
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-12">
              <div>
                <div className="inline-flex items-center gap-2 mb-3">
                  <Sparkles className="w-6 h-6 text-amber-500" />
                  <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Best Sellers</Badge>
                </div>
                <h2 className="text-4xl font-bold text-gray-900 mb-2">Popular Products</h2>
                <p className="text-xl text-gray-600">Most ordered items this month</p>
              </div>
              <Button variant="outline" asChild className="hidden md:flex border-2 border-teal-600 text-teal-700 hover:bg-teal-50">
                <Link to="/products">
                  View All Products
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white">Customer Success</Badge>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Trusted by Leading Organizations</h2>
            <p className="text-xl text-gray-600">Real results from real customers</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quote: "ProtonLabs has streamlined our procurement process. Same-day delivery and credit terms are game-changers.",
                author: "Dr. Priya Sharma",
                role: "Lab Director",
                org: "AIIMS Research Center",
                metric: "30% faster ordering"
              },
              {
                quote: "Outstanding product quality and technical support. Their HSN-compliant invoicing saves us hours of accounting work.",
                author: "Rajesh Kumar",
                role: "Purchase Manager",
                org: "Apollo Hospitals",
                metric: "Zero invoice errors"
              },
              {
                quote: "The bulk ordering system and dedicated account manager make managing our lab supplies effortless.",
                author: "Prof. Anil Desai",
                role: "Department Head",
                org: "IIT Mumbai",
                metric: "20% cost savings"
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
                  <Badge className="bg-gradient-to-r from-teal-100 to-indigo-100 text-teal-700 hover:from-teal-100 hover:to-indigo-100">
                    {testimonial.metric}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us - Enhanced with better visuals */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose ProtonLabs</h2>
            <p className="text-xl text-gray-600">Your trusted partner for laboratory supplies</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: FileText,
                title: 'GST Compliant Invoicing',
                desc: 'Automatic GST-compliant invoices with proper HSN codes, CGST/SGST breakdown for seamless accounting.',
                color: 'from-teal-500 to-teal-600',
                bgColor: 'bg-teal-100'
              },
              {
                icon: CreditCard,
                title: 'Flexible Credit Terms',
                desc: 'Net 15/30/45 payment options for approved organizations. Focus on research, not paperwork.',
                color: 'from-indigo-500 to-indigo-600',
                bgColor: 'bg-indigo-100'
              },
              {
                icon: Truck,
                title: 'Fast & Reliable Delivery',
                desc: 'Same-day dispatch for in-stock items. Track orders in real-time with 24/7 customer support.',
                color: 'from-emerald-500 to-emerald-600',
                bgColor: 'bg-emerald-100'
              },
              {
                icon: Shield,
                title: 'Quality Assurance',
                desc: 'All products from verified manufacturers. Certificates of Analysis (CoA) available on request.',
                color: 'from-purple-500 to-purple-600',
                bgColor: 'bg-purple-100'
              },
              {
                icon: TrendingUp,
                title: 'Bulk Order Benefits',
                desc: 'Special pricing for bulk orders. CSV import for quick ordering. Dedicated account manager.',
                color: 'from-orange-500 to-orange-600',
                bgColor: 'bg-orange-100'
              },
              {
                icon: Clock,
                title: 'Quick Reordering',
                desc: 'Save favorite products. Reorder from past orders with one click. Order templates available.',
                color: 'from-pink-500 to-pink-600',
                bgColor: 'bg-pink-100'
              }
            ].map((feature, index) => (
              <Card key={index} className="relative overflow-hidden hover:shadow-2xl transition-all group border-t-4" style={{ borderTopColor: feature.color.split(' ')[1] }}>
                <CardContent className="p-8">
                  <div className={`w-16 h-16 ${feature.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-8 h-8 bg-gradient-to-br ${feature.color} bg-clip-text text-transparent`} style={{ WebkitTextFillColor: 'transparent', WebkitBackgroundClip: 'text' }} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Compliance & Certifications - New Section */}
      <section className="py-16 bg-gray-50 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Compliance & Certifications</h3>
            <p className="text-gray-600">Meeting the highest industry standards</p>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-12 opacity-60">
            {['ISO 9001', 'GST Registered', 'Drug License', 'CDSCO Approved', 'MSDS Available'].map((cert, index) => (
              <div key={index} className="flex flex-col items-center">
                <Shield className="w-12 h-12 text-teal-600 mb-2" />
                <span className="text-sm font-semibold text-gray-700">{cert}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Credit Account CTA - Enhanced */}
      <section className="py-20 bg-gradient-to-br from-amber-400 via-orange-500 to-amber-500 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-10 md:p-16 border border-white/20 shadow-2xl">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-6">
              <CreditCard className="w-10 h-10 text-amber-600" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Ready to Open a Credit Account?
            </h2>
            <p className="text-xl md:text-2xl text-amber-50 mb-10 max-w-3xl mx-auto">
              Get flexible payment terms and streamline your procurement process
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-10 max-w-3xl mx-auto text-left">
              {[
                'Net 15/30/45 payment terms',
                'GST-compliant invoices',
                'Dedicated account manager',
                'Special bulk order pricing',
                'Quick approval process',
                'Priority customer support'
              ].map((benefit, index) => (
                <div key={index} className="flex items-start gap-3 text-white">
                  <CheckCircle2 className="w-6 h-6 text-amber-200 flex-shrink-0 mt-1" />
                  <span className="text-lg">{benefit}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="bg-white text-amber-600 hover:bg-amber-50 shadow-xl px-10 text-lg h-14">
                <Link to="/register">
                  Apply for Credit Account
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-2 border-white text-white hover:bg-white/10 backdrop-blur-sm px-10 text-lg h-14">
                <Link to="/contact">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Talk to Sales
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer - Enhanced */}
      <footer className="bg-gray-900 text-gray-300 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div>
              <h3 className="text-white text-2xl font-bold mb-4 bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">
                ProtonLabs
              </h3>
              <p className="text-gray-400 mb-4">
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
              <h4 className="text-white font-semibold mb-4 text-lg">Products</h4>
              <ul className="space-y-3 text-sm">
                <li><Link to="/products" className="hover:text-teal-400 transition">Browse All</Link></li>
                <li><Link to="/products?category=1" className="hover:text-teal-400 transition">Chemicals</Link></li>
                <li><Link to="/products?category=2" className="hover:text-teal-400 transition">Laboratory Equipment</Link></li>
                <li><Link to="/products?category=3" className="hover:text-teal-400 transition">Safety Supplies</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4 text-lg">Company</h4>
              <ul className="space-y-3 text-sm">
                <li><Link to="/about" className="hover:text-teal-400 transition">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-teal-400 transition">Contact</Link></li>
                <li><Link to="/register" className="hover:text-teal-400 transition">Create Account</Link></li>
                <li><Link to="/login" className="hover:text-teal-400 transition">Login</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4 text-lg">Contact</h4>
              <ul className="space-y-3 text-sm">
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

          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-gray-400">&copy; 2024 ProtonLabs. All rights reserved.</p>
              <div className="flex gap-6 text-sm">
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
