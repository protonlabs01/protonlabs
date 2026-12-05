import { Link } from 'react-router-dom';
import { ShoppingCart, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Product } from '../services/product.service';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { FavoriteButton } from './FavoriteButton';
import { useState } from 'react';
import { useCart } from '../contexts/CartContext';

interface ProductCardProps {
  product: Product;
  onQuickAdd?: (productId: number) => void;
  viewMode?: 'grid' | 'list';
}

export function ProductCard({ product, onQuickAdd, viewMode = 'grid' }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const { addToCart } = useCart();

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product.in_stock) return;

    setIsAdding(true);
    try {
      await addToCart(product.id, 1);

      // Show success toast with product info
      toast.success(
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          <div>
            <p className="font-semibold">Added to cart!</p>
            <p className="text-sm text-gray-600">{product.name}</p>
          </div>
        </div>
      );

      if (onQuickAdd) {
        onQuickAdd(product.id);
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
      toast.error('Failed to add product to cart');
    } finally {
      setIsAdding(false);
    }
  };

  // List view layout
  if (viewMode === 'list') {
    return (
      <Card
        className="group relative overflow-hidden hover:shadow-xl hover:border-teal-400 transition-all duration-300 cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Link to={`/products/${product.id}`} className="block">
          <div className="flex flex-col sm:flex-row gap-4 p-4">
            {/* Product Image - Left Side */}
            <div className="relative w-full sm:w-48 h-48 flex-shrink-0 bg-gradient-to-br from-teal-50 via-indigo-50 to-teal-100 rounded-lg overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-20 h-20 opacity-20">
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full text-teal-400">
                    <path d="M20 7h-4V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM10 5h4v2h-4V5zm10 15H4V9h16v11z" fill="currentColor"/>
                  </svg>
                </div>
              </div>

              {/* Favorite Button */}
              <div className={`absolute top-2 left-2 transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                <FavoriteButton productId={product.id} />
              </div>

              {/* Status Badges */}
              <div className="absolute top-2 right-2 flex flex-col gap-1">
                {product.low_stock && (
                  <Badge variant="warning" className="shadow-sm text-xs">
                    Low Stock
                  </Badge>
                )}
                {!product.in_stock && (
                  <Badge variant="error" className="shadow-sm text-xs">
                    Out of Stock
                  </Badge>
                )}
              </div>
            </div>

            {/* Product Details - Right Side */}
            <div className="flex-1 flex flex-col">
              {/* Manufacturer */}
              <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide font-medium">
                {product.manufacturer}
              </p>

              {/* Product Name */}
              <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-teal-600 transition-colors">
                {product.name}
              </h3>

              {/* Pack Size & SKU */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                <span className="font-medium">Pack: {product.pack_size}</span>
                <span className="font-mono text-gray-500">SKU: {product.sku}</span>
                <span className="font-mono text-gray-500">HSN: {product.hsn_code}</span>
              </div>

              {/* Price Section */}
              <div className="flex flex-wrap items-baseline gap-4 mb-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-gray-900">
                    ₹{Number(product.base_price).toFixed(2)}
                  </span>
                  <span className="text-xs text-gray-500">+ GST</span>
                </div>
                <div className="text-sm text-gray-600">
                  <span className="font-medium">₹{product.price_with_gst.toFixed(2)}</span>
                  <span className="text-gray-500"> (incl. {product.gst_rate}% GST)</span>
                </div>
              </div>

              {/* Footer - Stock Status & Action Button */}
              <div className="flex flex-wrap items-center gap-3 mt-auto">
                <Badge
                  variant={product.in_stock ? "success" : "error"}
                  className="text-xs"
                >
                  {product.in_stock ? 'In Stock' : 'Out of Stock'}
                </Badge>

                <Button
                  size="sm"
                  className="shadow-md hover:shadow-lg cursor-pointer"
                  onClick={handleQuickAdd}
                  disabled={!product.in_stock || isAdding}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  {isAdding ? 'Adding...' : 'Add to Cart'}
                </Button>
              </div>
            </div>
          </div>
        </Link>
      </Card>
    );
  }

  // Grid view layout (default)
  return (
    <Card
      className="group relative overflow-hidden hover:shadow-xl hover:border-teal-400 transition-all duration-300 hover:scale-[1.02]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/products/${product.id}`} className="block cursor-pointer">
        {/* Product Image Placeholder */}
        <div className="relative aspect-square bg-gradient-to-br from-teal-50 via-indigo-50 to-teal-100 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 opacity-20">
              <svg viewBox="0 0 24 24" fill="none" className="w-full h-full text-teal-400">
                <path d="M20 7h-4V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM10 5h4v2h-4V5zm10 15H4V9h16v11z" fill="currentColor"/>
              </svg>
            </div>
          </div>

          {/* Status Badges */}
          <div className="absolute top-2 right-2 flex flex-col gap-1">
            {product.low_stock && (
              <Badge variant="warning" className="shadow-sm">
                Low Stock
              </Badge>
            )}
            {!product.in_stock && (
              <Badge variant="error" className="shadow-sm">
                Out of Stock
              </Badge>
            )}
          </div>

          {/* Favorite Button */}
          <div className={`absolute top-2 left-2 transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
            <FavoriteButton productId={product.id} />
          </div>
        </div>

        {/* Product Info */}
        <CardContent className="p-4">
          {/* Manufacturer */}
          <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide font-medium">
            {product.manufacturer}
          </p>

          {/* Product Name */}
          <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2 min-h-[2.5rem] group-hover:text-teal-600 transition-colors">
            {product.name}
          </h3>

          {/* Pack Size & SKU */}
          <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
            <span className="font-medium">{product.pack_size}</span>
            <span className="font-mono text-gray-500">{product.sku}</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-2xl font-bold text-gray-900">
              ₹{Number(product.base_price).toFixed(2)}
            </span>
            <span className="text-xs text-gray-500">+ GST</span>
          </div>

          {/* Price with GST - Smaller */}
          <div className="text-xs text-gray-600 mb-3 pb-3 border-b border-gray-100">
            <span className="font-medium">₹{product.price_with_gst.toFixed(2)}</span>
            <span className="text-gray-500"> (incl. {product.gst_rate}% GST)</span>
          </div>

          {/* Footer - HSN & Stock Status */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500 font-mono">HSN: {product.hsn_code}</span>
            <Badge
              variant={product.in_stock ? "success" : "error"}
              className="text-xs"
            >
              {product.in_stock ? 'In Stock' : 'Out of Stock'}
            </Badge>
          </div>
        </CardContent>
      </Link>

      {/* Quick Add Button - Shows on Hover - Outside Link */}
      <div className="px-4 pb-4">
        <div className={`transition-all duration-200 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
          <Button
            size="sm"
            className="w-full shadow-md hover:shadow-lg cursor-pointer"
            onClick={handleQuickAdd}
            disabled={!product.in_stock || isAdding}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {isAdding ? 'Adding...' : 'Quick Add'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
