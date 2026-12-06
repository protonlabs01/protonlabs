import { useState } from 'react';
import { favoriteService } from '../services/favorite.service';
import { useAuth } from '../contexts/AuthContext';
import { toast } from '../lib/toast';

interface FavoriteButtonProps {
  productId: number;
  initialIsFavorite?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function FavoriteButton({ productId, initialIsFavorite = false, size = 'md' }: FavoriteButtonProps) {
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [loading, setLoading] = useState(false);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation if button is inside a link
    e.stopPropagation();

    if (!user || user.role !== 'customer') {
      toast.warning('Please login as a customer to add favorites');
      return;
    }

    setLoading(true);
    try {
      if (isFavorite) {
        await favoriteService.removeFavorite(productId);
        setIsFavorite(false);
      } else {
        await favoriteService.addFavorite(productId);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      toast.error('Failed to update favorites');
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'customer') {
    return null; // Don't show for non-customers
  }

  return (
    <button
      onClick={handleToggleFavorite}
      disabled={loading}
      className={`p-2 rounded-full hover:bg-gray-100 transition-colors ${
        loading ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <svg
        className={`${sizeClasses[size]} transition-colors ${
          isFavorite ? 'text-red-500 fill-current' : 'text-gray-400'
        }`}
        fill={isFavorite ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    </button>
  );
}
