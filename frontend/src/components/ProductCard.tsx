import { Link } from 'react-router-dom';
import { Product } from '../services/product.service';
import { FavoriteButton } from './FavoriteButton';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="relative bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow duration-200">
      {/* Favorite Button - Top Right */}
      <div className="absolute top-2 right-2 z-10">
        <FavoriteButton productId={product.id} />
      </div>

      <Link to={`/products/${product.id}`} className="block">
        <div className="p-5">
          <div className="flex justify-between items-start mb-3 pr-8">
            <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 flex-1">
              {product.name}
            </h3>
            {product.low_stock && (
              <span className="ml-2 px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                Low Stock
              </span>
            )}
          </div>

        <p className="text-sm text-gray-600 mb-2">{product.manufacturer}</p>
        <p className="text-sm text-gray-500 mb-4">{product.pack_size}</p>

        <div className="flex justify-between items-center mb-3">
          <div>
            <p className="text-sm text-gray-500">Base Price</p>
            <p className="text-xl font-bold text-blue-600">
              ₹{Number(product.base_price).toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">With GST ({product.gst_rate}%)</p>
            <p className="text-lg font-semibold text-gray-900">
              ₹{product.price_with_gst.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">HSN: {product.hsn_code}</span>
          <span
            className={`text-sm font-medium ${
              product.in_stock ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {product.in_stock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>
        </div>
      </Link>
    </div>
  );
}
