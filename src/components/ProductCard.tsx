import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product, ProductVariant } from '../types';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Check } from 'lucide-react';
import { VegMark } from './VegMark';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants && product.variants.length > 0 ? product.variants[0] : {
      id: `v-default-${product.id}`,
      product_id: product.id,
      weight_label: '500g',
      price: product.price,
      discount_price: product.discount_price,
      stock: product.stock_quantity
    }
  );
  const [added, setAdded] = useState(false);

  const displayPrice = selectedVariant.discount_price || selectedVariant.price || product.discount_price || product.price;
  const originalPrice = selectedVariant.discount_price ? selectedVariant.price : product.discount_price ? product.price : null;
  const effectiveStock = selectedVariant.stock ?? product.stock_quantity ?? 0;
  const isInStock = product.is_available !== false && effectiveStock > 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isInStock) return;
    addToCart(product, selectedVariant, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="bg-white border border-stone-200/90 rounded-lg overflow-hidden flex flex-col justify-between h-full shadow-[0_2px_6px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_14px_rgba(0,0,0,0.12)] transition-all duration-200">
      <div>
        {/* Product Image Container */}
        <Link to={`/products/${product.slug}`} className="block relative bg-stone-100/70 aspect-square overflow-hidden group border-b border-stone-200/60">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/images/products/ratlami_sev.jpg';
            }}
          />
          <div className="absolute inset-0 ring-1 ring-black/5 pointer-events-none"></div>

          {/* Badges */}
          <div className="absolute top-1 left-1 flex flex-col gap-0.5 z-10">
            {product.is_new && (
              <span className="px-1 py-0.2 text-[8px] sm:text-[9px] font-extrabold bg-amber-900 text-white rounded-xs shadow-xs">
                NEW
              </span>
            )}
            {originalPrice && (
              <span className="px-1 py-0.2 text-[8px] sm:text-[9px] font-extrabold bg-red-700 text-white rounded-xs shadow-xs">
                OFFER
              </span>
            )}
          </div>
        </Link>

        {/* Content Details */}
        <div className="p-1.5 sm:p-3 space-y-0.5">
          <div className="flex items-center justify-between gap-0.5">
            <div className="flex items-center gap-1 min-w-0">
              <VegMark size="xs" />
              <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-[#8C3B1B] truncate">
                {product.category_name || 'Namkeen'}
              </span>
            </div>
            <span className={`text-[7px] sm:text-[9px] font-extrabold px-1 py-0.1 rounded shrink-0 ${isInStock ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700'}`}>
              {isInStock ? 'IN STOCK' : 'OUT'}
            </span>
          </div>

          <Link to={`/products/${product.slug}`} className="block">
            <h3 className="font-bold text-stone-900 text-[11px] sm:text-xs leading-tight line-clamp-2 hover:text-[#8C3B1B]">
              {product.name}
            </h3>
          </Link>

          <p className="text-[10px] text-stone-500 line-clamp-1 hidden sm:block">
            {product.description}
          </p>

          {/* Variant Selector */}
          {product.variants && product.variants.length > 1 && (
            <div className="flex items-center gap-0.5 pt-0.5 flex-wrap">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariant(v)}
                  className={`text-[8px] sm:text-[10px] px-1 py-0.2 rounded border ${
                    selectedVariant.id === v.id
                      ? 'border-[#8C3B1B] bg-amber-50 text-[#8C3B1B] font-bold'
                      : 'border-stone-200 text-stone-600 bg-white'
                  }`}
                >
                  {v.weight_label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Price & Add To Cart */}
      <div className="px-1.5 pb-1.5 pt-1 sm:px-3 sm:pb-3 border-t border-stone-100 flex items-center justify-between gap-1">
        <div>
          <div className="flex items-baseline gap-0.5">
            <span className="font-black text-[#8C3B1B] text-[11px] sm:text-sm">
              ₹{displayPrice}
            </span>
            {originalPrice && (
              <span className="text-[9px] sm:text-[10px] text-stone-400 line-through">
                ₹{originalPrice}
              </span>
            )}
          </div>
          <span className="text-[8px] sm:text-[9px] text-stone-400 block font-mono">
            {selectedVariant.weight_label || '500g'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!isInStock}
          className={`px-1.5 py-1 sm:px-2.5 sm:py-1.5 text-[9px] sm:text-xs font-bold rounded flex items-center justify-center gap-0.5 shrink-0 ${
            added
              ? 'bg-green-700 text-white'
              : isInStock
              ? 'bg-[#8C3B1B] text-white hover:bg-[#6F2E14]'
              : 'bg-stone-200 text-stone-500 cursor-not-allowed'
          }`}
        >
          {added ? (
            <>
              <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              <span className="hidden sm:inline">ADDED</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              <span>ADD</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
