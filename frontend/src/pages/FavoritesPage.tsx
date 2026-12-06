import { useState, useEffect } from 'react';
import { toast } from '../lib/toast';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, Package, ShoppingBag } from 'lucide-react';
import { favoriteService, FavoriteProduct } from '../services/favorite.service';
import { cartService } from '../services/cart.service';
import { useCart } from '../contexts/CartContext';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export function FavoritesPage() {
  const navigate = useNavigate();
  const { refreshCart } = useCart();
  const [favorites, setFavorites] = useState<FavoriteProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState<number | null>(null);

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
      toast.error('Failed to remove from favorites');
    }
  };

  const handleAddToCart = async (productId: number, productName: string) => {
    setAddingToCart(productId);
    try {
      await cartService.addToCart(productId, 1);
      refreshCart();
      toast.success(`${productName} added to cart!`);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      toast.error('Failed to add to cart');
    } finally {
      setAddingToCart(null);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Link to="/" className="hover:text-teal-600 transition cursor-pointer">Home</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">My Favorites</span>
          </div>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 flex items-center gap-3">
              <Heart className="w-8 h-8 text-teal-600 fill-teal-600" />
              My Favorites
            </h1>
            {favorites.length > 0 && (
              <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100">
                {favorites.length} {favorites.length === 1 ? 'item' : 'items'}
              </Badge>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="inline-flex flex-col items-center gap-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-teal-100"></div>
                <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
              </div>
              <p className="text-gray-600 font-medium">Loading favorites...</p>
            </div>
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-12 md:py-20">
            <div className="w-24 h-24 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-12 h-12 text-teal-600" />
            </div>
            <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">No Favorites Yet</h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Start adding products you love to your favorites and they'll appear here!
            </p>
            <Button
              onClick={() => navigate('/products')}
              size="lg"
              className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600"
            >
              <ShoppingBag className="w-5 h-5 mr-2" />
              Browse Products
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {favorites.map((product) => (
              <Card
                key={product.id}
                className="group hover:shadow-xl transition-all duration-300 hover:border-teal-500"
              >
                <CardContent className="p-0">
                  {/* Product Image */}
                  <Link to={`/products/${product.id}`} className="block relative overflow-hidden">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-teal-50 via-indigo-50 to-teal-100 flex items-center justify-center">
                        <Package className="w-16 h-16 text-teal-400 opacity-30" />
                      </div>
                    )}
                    {/* Favorite Badge */}
                    <div className="absolute top-2 right-2">
                      <div className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center">
                        <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                      </div>
                    </div>
                  </Link>

                  <div className="p-4">
                    {/* Product Info */}
                    <Link to={`/products/${product.id}`}>
                      <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-teal-600 transition cursor-pointer">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="text-xs text-gray-500 mb-3 uppercase tracking-wide font-medium">
                      {product.manufacturer}
                    </p>

                    <div className="flex items-baseline justify-between mb-3">
                      <div>
                        <span className="text-xl font-bold text-teal-600">
                          ₹{product.price_with_gst.toFixed(2)}
                        </span>
                        <p className="text-xs text-gray-500">incl. GST</p>
                      </div>
                      <span className="text-sm text-gray-600 font-medium">
                        {product.pack_size}
                      </span>
                    </div>

                    {/* Stock Status */}
                    <div className="mb-4">
                      {!product.in_stock ? (
                        <Badge variant="error" className="text-xs">Out of Stock</Badge>
                      ) : product.low_stock ? (
                        <Badge variant="warning" className="text-xs">Low Stock</Badge>
                      ) : (
                        <Badge variant="success" className="text-xs">In Stock</Badge>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleAddToCart(product.id, product.name)}
                        disabled={!product.in_stock || addingToCart === product.id}
                        className="flex-1 bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600"
                        size="sm"
                      >
                        {addingToCart === product.id ? (
                          <>Adding...</>
                        ) : (
                          <>
                            <ShoppingCart className="w-4 h-4 mr-1" />
                            Add to Cart
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={() => handleRemoveFavorite(product.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 px-3"
                        title="Remove from favorites"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
