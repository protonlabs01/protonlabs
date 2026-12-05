import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Filter, X, Package, SlidersHorizontal } from 'lucide-react';
import { productService, Product, Category, SearchFilters } from '../services/product.service';
import { ProductCard } from '../components/ProductCard';
import { Pagination } from '../components/Pagination';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [manufacturers, setManufacturers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const query = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const categoryId = searchParams.get('category') ? parseInt(searchParams.get('category')!) : undefined;
  const manufacturer = searchParams.get('manufacturer') || undefined;
  const inStock = searchParams.get('in_stock') === 'true' ? true : searchParams.get('in_stock') === 'false' ? false : undefined;
  const sort = (searchParams.get('sort') || 'relevance') as SearchFilters['sort'];

  useEffect(() => {
    loadProducts();
  }, [query, page, categoryId, manufacturer, inStock, sort]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const filters: SearchFilters = {
        search: query,
        category_id: categoryId,
        manufacturer,
        in_stock: inStock,
        sort,
      };

      const response = await productService.listProducts(page, 12, filters);
      setProducts(response.products);
      setPagination({
        page: response.pagination.page,
        totalPages: response.pagination.totalPages,
        total: response.pagination.total,
      });

      // Extract unique manufacturers from results
      const uniqueManufacturers = [...new Set(response.products.map((p) => p.manufacturer))];
      setManufacturers(uniqueManufacturers);
    } catch (error) {
      console.error('Failed to load search results:', error);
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

  const updateFilter = (key: string, value: string | null) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === null || value === '') {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    newParams.delete('page'); // Reset to page 1 when filtering
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchParams({ q: query });
  };

  const activeFiltersCount = [categoryId, manufacturer, inStock].filter(Boolean).length;

  const FiltersSidebar = () => (
    <Card className="shadow-lg sticky top-24">
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-teal-600" />
            <h2 className="font-semibold text-gray-900">Filters</h2>
            {activeFiltersCount > 0 && (
              <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100">
                {activeFiltersCount}
              </Badge>
            )}
          </div>
          <Button
            onClick={clearFilters}
            variant="ghost"
            size="sm"
            className="text-teal-600 hover:text-teal-700 hover:bg-teal-50"
          >
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        </div>

        {/* Stock Filter */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-900 mb-3 text-sm">Availability</h3>
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={inStock === true}
              onChange={(e) => updateFilter('in_stock', e.target.checked ? 'true' : null)}
              className="rounded border-gray-300 text-teal-600 focus:ring-teal-500 w-4 h-4 mr-3"
            />
            <span className="text-sm text-gray-700">In Stock Only</span>
          </label>
        </div>

        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Category</h3>
            <select
              value={categoryId || ''}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="w-full rounded-lg border-2 border-gray-300 focus:border-teal-500 focus:ring-teal-500 text-sm py-2 px-3"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Manufacturer Filter */}
        {manufacturers.length > 1 && (
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Manufacturer</h3>
            <select
              value={manufacturer || ''}
              onChange={(e) => updateFilter('manufacturer', e.target.value)}
              className="w-full rounded-lg border-2 border-gray-300 focus:border-teal-500 focus:ring-teal-500 text-sm py-2 px-3"
            >
              <option value="">All Manufacturers</option>
              {manufacturers.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Link to="/" className="hover:text-teal-600 transition cursor-pointer">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-teal-600 transition cursor-pointer">Products</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Search Results</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 flex items-center gap-3 mb-2">
                <Search className="w-8 h-8 text-teal-600" />
                Search Results
              </h1>
              {query && (
                <p className="text-gray-600">
                  Results for <span className="font-semibold text-gray-900">"{query}"</span>
                </p>
              )}
            </div>
            <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100 self-start sm:self-auto">
              {pagination.total} {pagination.total === 1 ? 'product' : 'products'} found
            </Badge>
          </div>
        </div>

        {/* Mobile Filters Button */}
        <div className="lg:hidden mb-4">
          <Button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            variant="outline"
            className="w-full border-2 border-teal-600 text-teal-700 hover:bg-teal-50"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Filters
            {activeFiltersCount > 0 && (
              <Badge className="bg-teal-600 text-white hover:bg-teal-600 ml-2">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </div>

        {/* Mobile Filters Dropdown */}
        {showMobileFilters && (
          <div className="lg:hidden mb-6">
            <FiltersSidebar />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 md:gap-8">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block">
            <FiltersSidebar />
          </aside>

          {/* Results */}
          <div>
            {/* Sort Bar */}
            <Card className="shadow-md mb-6">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <span className="text-sm text-gray-600">
                    Showing <span className="font-semibold text-gray-900">{products.length}</span> of{' '}
                    <span className="font-semibold text-gray-900">{pagination.total}</span> products
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Sort by:</span>
                    <select
                      value={sort}
                      onChange={(e) => updateFilter('sort', e.target.value)}
                      className="rounded-lg border-2 border-gray-300 focus:border-teal-500 focus:ring-teal-500 text-sm py-1.5 px-3 cursor-pointer"
                    >
                      <option value="relevance">Relevance</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                      <option value="name_asc">Name: A to Z</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Products Grid */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="inline-flex flex-col items-center gap-4">
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full border-4 border-teal-100"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
                  </div>
                  <p className="text-gray-600 font-medium">Searching products...</p>
                </div>
              </div>
            ) : products.length === 0 ? (
              <Card className="shadow-lg">
                <CardContent className="p-12 text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Package className="w-12 h-12 text-gray-400" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">No Products Found</h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    Try adjusting your search or filters to find what you're looking for.
                  </p>
                  <Button
                    onClick={clearFilters}
                    className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    onPageChange={(newPage) => updateFilter('page', String(newPage))}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
