import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatNaira } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    navigate,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#03174E]/55 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />

      <aside
        aria-label="Shopping Cart"
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
      >
        <div className="px-5 py-4 bg-[#041B58] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F6C300]" />
            <h2 className="font-display text-base font-bold">
              Your Cart ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 divide-y divide-[#EEF2FA]">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#EEF3FF] text-[#062575] flex items-center justify-center">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1736]">
                  Your shopping cart is empty
                </h3>
                <p className="text-sm text-[#51607F] mt-1">
                  Explore smartphones, laptops, smartwatches, and genuine accessories.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/shop');
                }}
                className="inline-flex items-center justify-center bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-bold text-sm px-6 py-3 rounded-lg transition-colors"
              >
                Explore Products
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={`${item.productId}-${item.color}`} className="py-4 flex gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate(`/product/${item.slug}`);
                  }}
                  className="w-20 h-20 rounded-lg overflow-hidden bg-[#F7F9FC] border border-[#E3E9F4] shrink-0"
                >
                  <ProductVisual
                    src={item.image}
                    alt={item.name}
                    visualStyle={item.visualStyle}
                    brand={item.brand}
                  />
                </button>

                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate(`/product/${item.slug}`);
                    }}
                    className="text-left font-display text-sm font-bold text-[#0B1736] hover:text-[#062575] line-clamp-2"
                  >
                    {item.name}
                  </button>
                  <p className="text-xs text-[#51607F] mt-0.5">
                    {item.brand} · {item.color}
                  </p>
                  <p className="font-display text-sm font-extrabold text-[#041B58] mt-1 tabular-nums">
                    {formatNaira(item.price * item.quantity)}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#D4DEEF] rounded-lg bg-[#F7F9FC]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.color, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#041B58] hover:bg-[#EEF3FF]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.color, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#041B58] hover:bg-[#EEF3FF]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.color)}
                      aria-label={`Remove ${item.name}`}
                      className="p-2 text-[#6B7A99] hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 bg-[#F7F9FC] border-t border-[#E3E9F4] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#51607F] font-medium">Subtotal</span>
              <span className="font-display text-lg font-extrabold text-[#041B58] tabular-nums">
                {formatNaira(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-[#51607F]">
              {cartSubtotal >= 300000
                ? 'Qualifies for FREE priority delivery!'
                : 'Nationwide delivery fee calculated at checkout.'}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/cart');
                }}
                className="py-3 px-4 rounded-lg border border-[#062575] text-[#062575] hover:bg-[#EEF3FF] font-bold text-sm transition-colors"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/checkout');
                }}
                className="py-3 px-4 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm transition-colors"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
