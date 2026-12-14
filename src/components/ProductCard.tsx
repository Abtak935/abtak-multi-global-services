import React from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import type { Product } from '../../shared/types';
import { useStore } from '../context/StoreContext';
import { formatNaira } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted, navigate } = useStore();
  const wishlisted = isWishlisted(product.id);

  return (
    <article className="group flex flex-col bg-white rounded-xl border border-[#E3E9F4] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-12px_rgba(6,37,117,0.16)]">
      <div className="relative aspect-[4/3] bg-[#F7F9FC] overflow-hidden">
        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#062575]"
          aria-label={`View details for ${product.name}`}
        >
          <ProductVisual
            src={product.images[0]}
            alt={product.name}
            visualStyle={product.visualStyle}
            brand={product.brand}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {product.discountPercent ? (
          <span className="absolute top-3 left-3 bg-[#F6C300] text-[#041B58] text-xs font-extrabold px-2.5 py-1 rounded-md shadow-xs tabular-nums">
            -{product.discountPercent}%
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            wishlisted
              ? 'bg-[#062575] text-[#F6C300]'
              : 'bg-white/90 text-[#0B1736] hover:bg-[#062575] hover:text-white'
          } shadow-xs`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex-1 flex flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#51607F] mb-1.5">
          <span className="font-bold uppercase tracking-wider text-[#062575]">{product.brand}</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-[#F6C300] text-[#F6C300]" />
            <span className="font-semibold text-[#0B1736]">{product.rating.toFixed(1)}</span>
            <span>({product.reviewCount})</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="text-left font-display text-[15px] sm:text-base font-bold text-[#0B1736] leading-snug line-clamp-2 hover:text-[#062575] transition-colors mb-1.5"
        >
          {product.name}
        </button>

        <p className="text-xs sm:text-[13px] text-[#51607F] line-clamp-2 leading-relaxed mb-4">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-3 border-t border-[#F0F4FA]">
          <div className="flex items-baseline gap-2.5 mb-3">
            <span className="font-display text-lg font-extrabold text-[#041B58] tabular-nums">
              {formatNaira(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price ? (
              <span className="text-xs text-[#6B7A99] line-through tabular-nums">
                {formatNaira(product.originalPrice)}
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => addToCart(product)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-bold text-xs sm:text-[13px] py-2 px-2.5 sm:px-3 rounded-lg transition-colors whitespace-nowrap"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/product/${product.slug}`)}
              className="inline-flex items-center justify-center min-h-[40px] bg-[#EEF3FF] hover:bg-[#062575] text-[#062575] hover:text-white font-semibold text-xs sm:text-[13px] py-2 px-2.5 sm:px-3 rounded-lg transition-colors whitespace-nowrap"
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
