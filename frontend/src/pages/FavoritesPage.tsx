import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { favoriteService, FavoriteProduct } from '../services/favorite.service';
import { cartService } from '../services/cart.service';
import { useCart } from '../contexts/CartContext';

export function FavoritesPage() {
  const { refreshCart } = useCart();
  const [favorites, setFavorites] = useState<FavoriteProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const data = await favoriteService.listFavorites();
      setFavorites(data.favorites);
    } catch (error) {
      console.error('Failed to load favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (productId: number) => {
    try {
      await favoriteService.removeFavorite(productId);
      setFavorites(favorites.filter((fav) => fav.id !== productId));
    } catch (error) {
      console.error('Failed to remove favorite:', error);
      alert('Failed to remove from favorites');
    }
  };

  const handleAddToCart = async (productId: number, productName: string) => {
    try {
      await cartService.addToCart(productId, 1);
      refreshCart();
      alert(`${productName} added to cart!`);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Failed to add to cart');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">My Favorites</h1>
            <Link
              to="/products"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              ← Back to Products
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading favorites...</p>
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No favorites yet</h3>
            <p className="mt-2 text-gray-600">
              Start adding products you love to your favorites!
            </p>
            <Link
              to="/products"
              className="mt-4 inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-4 text-gray-600">
              {favorites.length} product{favorites.length !== 1 ? 's' : ''} in your favorites
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {favorites.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                >
                  {/* Product Image */}
                  <Link to={`/products/${product.id}`} className="block">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-48 object-cover"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                        <svg
                          className="w-16 h-16 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                          />
                        </svg>
                      </div>
                    )}
                  </Link>

                  <div className="p-4">
                    {/* Product Info */}
                    <Link to={`/products/${product.id}`}>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="text-sm text-gray-600 mb-2">
                      {product.manufacturer}
                    </p>

                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xl font-bold text-gray-900">
                        {formatCurrency(product.price_with_gst)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {product.pack_size}
                      </span>
                    </div>

                    {/* Stock Status */}
                    {!product.in_stock ? (
                      <div className="mb-3 text-sm text-red-600 font-medium">
                        Out of Stock
                      </div>
                    ) : product.low_stock ? (
                      <div className="mb-3 text-sm text-orange-600 font-medium">
                        Low Stock
                      </div>
                    ) : (
                      <div className="mb-3 text-sm text-green-600 font-medium">
                        In Stock
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAddToCart(product.id, product.name)}
                        disabled={!product.in_stock}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium"
                      >
                        Add to Cart
                      </button>
                      <button
                        onClick={() => handleRemoveFavorite(product.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Remove from favorites"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
