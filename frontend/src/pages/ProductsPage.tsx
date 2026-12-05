import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Grid3x3, List, Filter, X } from 'lucide-react';
import { productService, Product, Category } from '../services/product.service';
import { ProductCard } from '../components/ProductCard';
import { Pagination } from '../components/Pagination';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

export function ProductsPage() {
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
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-8">
        {/* Left Sidebar - Filters (Desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-wide flex items-center justify-between">
                <span>Filters</span>
                {categoryId && (
                  <button
                    onClick={() => handleCategoryChange(null)}
                    className="text-xs text-teal-600 hover:text-teal-700 font-normal normal-case cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </h2>

              {/* Categories */}
              <div className="mb-6">
                <h3 className="text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wide">Categories</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => handleCategoryChange(null)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all cursor-pointer ${
                      !categoryId
                        ? 'bg-gradient-to-r from-teal-600 to-teal-500 text-white'
                        : 'text-gray-700 hover:bg-teal-50'
                    }`}
                  >
                    All Products
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryChange(category.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all cursor-pointer ${
                        categoryId === category.id
                          ? 'bg-gradient-to-r from-teal-600 to-teal-500 text-white'
                          : 'text-gray-700 hover:bg-teal-50'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div>
          {/* Page Header with Breadcrumbs */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600 mb-2">
              <Link to="/" className="hover:text-teal-600 transition cursor-pointer">Home</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">Products</span>
              {selectedCategory && (
                <>
                  <span>/</span>
                  <span className="text-gray-900 font-medium truncate max-w-[150px]">{selectedCategory.name}</span>
                </>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              {selectedCategory ? selectedCategory.name : 'All Products'}
            </h1>
            <p className="text-sm md:text-base text-gray-600 mt-1">
              Showing {pagination.totalProducts} {pagination.totalProducts === 1 ? 'product' : 'products'}
            </p>
          </div>

          {/* Controls Bar */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 md:p-4 mb-4 md:mb-6">
            <div className="flex items-center justify-between flex-wrap gap-3 md:gap-4">
              <div className="flex items-center gap-2 flex-wrap">
                {/* Mobile Filter Toggle */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden gap-2 border-2 border-teal-600 text-teal-700 hover:bg-teal-50 cursor-pointer"
                >
                  <Filter className="w-3 h-3 md:w-4 md:h-4" />
                  <span className="hidden sm:inline">{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
                  <span className="sm:hidden">Filters</span>
                </Button>
                {categoryId && (
                  <Badge className="gap-2 bg-teal-100 text-teal-700 hover:bg-teal-100 text-xs md:text-sm">
                    {selectedCategory?.name}
                    <button
                      onClick={() => handleCategoryChange(null)}
                      className="ml-1 hover:bg-teal-200 rounded-full p-0.5 transition cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs md:text-sm text-gray-600 mr-1 md:mr-2 hidden sm:inline">View:</span>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className={`cursor-pointer ${viewMode === 'grid' ? 'bg-gradient-to-r from-teal-600 to-teal-500' : 'border-teal-600 text-teal-700 hover:bg-teal-50'}`}
                >
                  <Grid3x3 className="w-3 h-3 md:w-4 md:h-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={`cursor-pointer ${viewMode === 'list' ? 'bg-gradient-to-r from-teal-600 to-teal-500' : 'border-teal-600 text-teal-700 hover:bg-teal-50'}`}
                >
                  <List className="w-3 h-3 md:w-4 md:h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile Category Filters */}
          {showFilters && (
            <div className="lg:hidden bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6 mb-4 md:mb-6">
              <h2 className="text-xs md:text-sm font-semibold text-gray-900 mb-3 md:mb-4 uppercase tracking-wide">Filter by Category</h2>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={!categoryId ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleCategoryChange(null)}
                  className={`rounded-full text-xs md:text-sm cursor-pointer ${!categoryId ? 'bg-gradient-to-r from-teal-600 to-teal-500' : 'border-teal-600 text-teal-700 hover:bg-teal-50'}`}
                >
                  All Products
                </Button>
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={categoryId === category.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleCategoryChange(category.id)}
                    className={`rounded-full text-xs md:text-sm cursor-pointer ${categoryId === category.id ? 'bg-gradient-to-r from-teal-600 to-teal-500' : 'border-teal-600 text-teal-700 hover:bg-teal-50'}`}
                  >
                    {category.name}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Products Grid/List */}
          {loading ? (
          <div className="text-center py-16 md:py-20">
            <div className="inline-flex flex-col items-center gap-4">
              <div className="relative w-14 h-14 md:w-16 md:h-16">
                <div className="absolute inset-0 rounded-full border-4 border-teal-100"></div>
                <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
              </div>
              <p className="text-sm md:text-base text-gray-600 font-medium">Loading products...</p>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 md:py-20">
            <div className="inline-flex flex-col items-center gap-4">
              <div className="w-20 h-20 md:w-24 md:h-24 bg-gray-100 rounded-full flex items-center justify-center">
                <Search className="w-10 h-10 md:w-12 md:h-12 text-gray-400" />
              </div>
              <p className="text-lg md:text-xl font-semibold text-gray-900">No products found</p>
              <p className="text-sm md:text-base text-gray-600">Try adjusting your filters or search criteria</p>
              {categoryId && (
                <Button
                  variant="outline"
                  onClick={() => handleCategoryChange(null)}
                  className="border-2 border-teal-600 text-teal-700 hover:bg-teal-50 cursor-pointer"
                >
                  View All Products
                </Button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className={`grid gap-4 md:gap-6 ${
              viewMode === 'grid'
                ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                : 'grid-cols-1'
            }`}>
              {products.map((product) => (
                <div key={product.id} data-product-id={product.id} className="transition-all duration-300">
                  <ProductCard product={product} onQuickAdd={handleQuickAdd} viewMode={viewMode} />
                </div>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-6 md:mt-8">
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
      </div>
    </Layout>
  );
}
