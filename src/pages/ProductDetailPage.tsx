import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import type { Product } from '../../shared/types';
import { WhatsAppIcon } from '../components/Icons';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatNaira } from '../utils/format';

export function ProductDetailPage({ slug }: { slug: string }) {
  const { addToCart, toggleWishlist, isWishlisted, navigate, siteCms } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setLoading(true);
    setSelectedImageIdx(0);
    setQuantity(1);
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.product) {
          setProduct(data.product);
          setRelated(data.related || []);
          setSelectedColor(data.product.colors?.[0] || 'Standard');
        } else {
          setProduct(null);
        }
        setLoading(false);
      })
      .catch(() => {
        setProduct(null);
        setLoading(false);
      });
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    document.title =
      product.seoTitle?.trim() || `${product.name} | ABTAK MULTI GLOBAL SERVICES`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        product.seoDescription?.trim() || product.shortDescription || product.description
      );
    }
  }, [product]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-[4/3] rounded-2xl bg-[#F7F9FC] animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 bg-[#F7F9FC] rounded animate-pulse" />
            <div className="h-24 w-full bg-[#F7F9FC] rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold text-[#041B58]">
          Product Not Found
        </h1>
        <p className="text-sm text-[#51607F]">
          This gadget may have moved or is currently out of catalog rotation.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="bg-[#F6C300] text-[#041B58] font-bold text-sm px-6 py-3 rounded-lg"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const directWhatsAppUrl = buildWhatsAppUrl(
    `Hello ABTAK MULTI GLOBAL SERVICES, I want to buy:\n• ${product.name}\n• Color: ${selectedColor}\n• Quantity: ${quantity}\n• Price: ${formatNaira(product.price * quantity)}\nPlease assist with order confirmation.`,
    siteCms.settings.whatsappNumber
  );

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-xs text-[#51607F] mb-6">
          <button type="button" onClick={() => navigate('/')} className="hover:text-[#062575]">
            Home
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => navigate(`/category/${product.category}`)}
            className="hover:text-[#062575]"
          >
            {product.categoryName}
          </button>
          <span>/</span>
          <span className="font-semibold text-[#041B58]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Gallery */}
          <div className="lg:col-span-6 space-y-3 lg:sticky lg:top-28">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#F7F9FC] border border-[#E3E9F4]">
              <ProductVisual
                src={product.images[selectedImageIdx] || product.images[0]}
                alt={product.name}
                visualStyle={product.visualStyle}
                brand={product.brand}
              />
              {product.discountPercent ? (
                <span className="absolute top-4 left-4 bg-[#F6C300] text-[#041B58] text-xs font-extrabold px-3 py-1 rounded-md tabular-nums">
                  Save {product.discountPercent}%
                </span>
              ) : null}
            </div>

            {product.images.length > 1 && (
              <div className="flex items-center gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`w-24 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors ${
                      idx === selectedImageIdx ? 'border-[#062575]' : 'border-[#E3E9F4]'
                    }`}
                  >
                    <ProductVisual
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      visualStyle={product.visualStyle}
                      brand={product.brand}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Purchase Module */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-3 text-xs text-[#51607F] mb-2">
                <span className="font-extrabold uppercase tracking-wider text-[#062575]">
                  {product.brand}
                </span>
                <span>&middot;</span>
                <span>{product.categoryName}</span>
                <span>&middot;</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0B1736] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#F6C300] text-[#F6C300]" />
                  {product.rating.toFixed(1)} ({product.reviewCount} reviews)
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B58] leading-tight">
                {product.name}
              </h1>
              <p className="text-sm sm:text-base text-[#51607F] mt-3 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Pricing */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#F7F9FC] border border-[#E3E9F4] flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#51607F]">Current Selling Price</p>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="font-display text-3xl font-extrabold text-[#041B58] tabular-nums">
                    {formatNaira(product.price)}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-base text-[#6B7A99] line-through tabular-nums">
                      {formatNaira(product.originalPrice)}
                    </span>
                  )}
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#062575]">
                <CheckCircle2 className="w-4 h-4 text-[#062575]" />
                {product.inStock ? 'In Stock & Ready to Ship' : 'Available on Pre-Order'}
              </span>
            </div>

            {/* Color Variants */}
            {product.colors.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#51607F] mb-2">
                  Selected Finish: <span className="text-[#041B58]">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors ${
                        selectedColor === color
                          ? 'border-[#062575] bg-[#EEF3FF] text-[#062575]'
                          : 'border-[#D4DEEF] bg-white text-[#233256] hover:border-[#062575]/40'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Primary Actions */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center border border-[#D4DEEF] rounded-lg bg-[#F7F9FC] h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-full flex items-center justify-center text-[#041B58] hover:bg-[#EEF3FF]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-extrabold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="w-11 h-full flex items-center justify-center text-[#041B58] hover:bg-[#EEF3FF]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(product, selectedColor, quantity, true)}
                  className="flex-1 min-w-[180px] h-12 inline-flex items-center justify-center gap-2 bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm rounded-lg px-6 transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Save to Wishlist"
                  className={`h-12 w-12 rounded-lg border flex items-center justify-center transition-colors ${
                    wishlisted
                      ? 'bg-[#062575] border-[#062575] text-[#F6C300]'
                      : 'border-[#D4DEEF] text-[#041B58] hover:bg-[#EEF3FF]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(product, selectedColor, quantity, false);
                    navigate('/checkout');
                  }}
                  className="h-12 bg-[#062575] hover:bg-[#0B38A4] text-white font-bold text-sm rounded-lg transition-colors"
                >
                  Buy Now &rarr;
                </button>

                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 inline-flex items-center justify-center gap-2 bg-[#128C7E] hover:bg-[#075E54] text-white font-bold text-sm rounded-lg transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Order via WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Technical Specifications */}
            <div className="pt-2">
              <h2 className="font-display text-base font-bold text-[#041B58] mb-3">
                Key Specifications
              </h2>
              <div className="rounded-xl border border-[#E3E9F4] overflow-hidden divide-y divide-[#E3E9F4]">
                {product.specs.map((spec, idx) => (
                  <div
                    key={`${spec.label}-${idx}`}
                    className="grid grid-cols-3 gap-3 px-4 py-3 text-xs sm:text-sm bg-white"
                  >
                    <span className="font-semibold text-[#51607F]">{spec.label}</span>
                    <span className="col-span-2 font-medium text-[#0B1736]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#51607F]">
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-[#F7F9FC] border border-[#E3E9F4]">
                <ShieldCheck className="w-5 h-5 text-[#062575] shrink-0" />
                <span>Genuine warranty &amp; pre-dispatch verification</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-[#F7F9FC] border border-[#E3E9F4]">
                <Truck className="w-5 h-5 text-[#062575] shrink-0" />
                <span>Fast dispatch across Lagos &amp; nationwide</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#E3E9F4]">
            <h2 className="font-display text-2xl font-extrabold text-[#041B58] mb-6">
              Related Gadgets &amp; Accessories
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
