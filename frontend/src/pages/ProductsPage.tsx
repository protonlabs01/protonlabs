import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Grid3x3, List, Filter, X } from 'lucide-react';
import { productService, Product, Category } from '../services/product.service';
import { ProductCard } from '../components/ProductCard';
import { Pagination } from '../components/Pagination';
import { CartIcon } from '../components/CartIcon';
import { SearchBar } from '../components/SearchBar';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';

export function ProductsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalProducts: 0,
  });

  const page = parseInt(searchParams.get('page') || '1');
  const categoryId = searchParams.get('category') ? parseInt(searchParams.get('category')!) : undefined;

  useEffect(() => {
    loadProducts();
  }, [page, categoryId]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await productService.listProducts(page, 12, categoryId ? { category_id: categoryId } : undefined);
      setProducts(response.products);
      setPagination({
        page: response.pagination.page,
        totalPages: response.pagination.totalPages,
        totalProducts: response.pagination.total || 0,
      });
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await productService.listCategories();
      setCategories(response.categories);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const handlePageChange = (newPage: number) => {
    searchParams.set('page', String(newPage));
    setSearchParams(searchParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryChange = (catId: number | null) => {
    const params = new URLSearchParams();
    if (catId) {
      params.set('category', String(catId));
    }
    params.set('page', '1');
    setSearchParams(params);
  };

  const handleQuickAdd = (productId: number) => {
    // Show a subtle success indication
    const element = document.querySelector(`[data-product-id="${productId}"]`);
    if (element) {
      element.classList.add('ring-2', 'ring-green-500');
      setTimeout(() => {
        element.classList.remove('ring-2', 'ring-green-500');
      }, 1000);
    }
  };

  const selectedCategory = categories.find(c => c.id === categoryId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Modern Header */}
      <header className="bg-white/95 backdrop-blur-sm shadow-sm sticky top-0 z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary-600 via-secondary-500 to-accent-600 bg-clip-text text-transparent whitespace-nowrap">
              ProtonLabs
            </Link>
            <div className="flex-1 max-w-2xl">
              <SearchBar />
            </div>
            <div className="flex items-center gap-4">
              {user?.role === 'customer' && <CartIcon />}
              <Button variant="ghost" asChild>
                <Link to="/dashboard">Dashboard</Link>
              </Button>
              {!user ? (
                <>
                  <Button variant="ghost" asChild>
                    <Link to="/login">Login</Link>
                  </Button>
                  <Button asChild>
                    <Link to="/register">Get Started</Link>
                  </Button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Header with Breadcrumbs */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Link to="/" className="hover:text-primary-600">Home</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Products</span>
            {selectedCategory && (
              <>
                <span>/</span>
                <span className="text-gray-900 font-medium">{selectedCategory.name}</span>
              </>
            )}
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            {selectedCategory ? selectedCategory.name : 'All Products'}
          </h1>
          <p className="text-gray-600 mt-1">
            Showing {pagination.totalProducts} {pagination.totalProducts === 1 ? 'product' : 'products'}
          </p>
        </div>

        {/* Controls Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="gap-2"
              >
                <Filter className="w-4 h-4" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </Button>
              {categoryId && (
                <Badge variant="secondary" className="gap-2">
                  {selectedCategory?.name}
                  <button
                    onClick={() => handleCategoryChange(null)}
                    className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 mr-2">View:</span>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        {showFilters && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-wide">Filter by Category</h2>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={!categoryId ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleCategoryChange(null)}
                className="rounded-full"
              >
                All Products
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={categoryId === category.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleCategoryChange(category.id)}
                  className="rounded-full"
                >
                  {category.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Products Grid/List */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-flex flex-col items-center gap-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-primary-100"></div>
                <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin"></div>
              </div>
              <p className="text-gray-600 font-medium">Loading products...</p>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex flex-col items-center gap-4">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
                <Search className="w-12 h-12 text-gray-400" />
              </div>
              <p className="text-xl font-semibold text-gray-900">No products found</p>
              <p className="text-gray-600">Try adjusting your filters or search criteria</p>
              {categoryId && (
                <Button variant="outline" onClick={() => handleCategoryChange(null)}>
                  View All Products
                </Button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className={`grid gap-6 ${
              viewMode === 'grid'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid-cols-1'
            }`}>
              {products.map((product) => (
                <div key={product.id} data-product-id={product.id} className="transition-all duration-300">
                  <ProductCard product={product} onQuickAdd={handleQuickAdd} />
                </div>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
