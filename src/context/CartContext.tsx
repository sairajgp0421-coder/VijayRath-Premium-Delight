import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, ProductVariant, CartItem, Coupon } from '../types';
import { DB } from '../services/db';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, variant: ProductVariant, quantity?: number) => void;
  reorderItems: (orderItems: Array<{ product_id: string; variant_id?: string; quantity: number }>) => Promise<number>;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  shippingFee: number;
  setCustomShippingFee: (fee: number) => void;
  discountAmount: number;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  redeemedPoints: number;
  pointsDiscountAmount: number;
  applyLoyaltyPoints: (points: number, userAvailablePoints: number) => { success: boolean; message: string };
  removeLoyaltyPoints: () => void;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'vr_cart_items_session';
const COUPON_STORAGE_KEY = 'vr_cart_applied_coupon';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse cart items:', e);
    }
    return [];
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    try {
      const saved = localStorage.getItem(COUPON_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse coupon:', e);
    }
    return null;
  });

  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [customShippingFee, setCustomShippingFee] = useState<number | null>(null);
  const [redeemedPoints, setRedeemedPoints] = useState<number>(0);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem(COUPON_STORAGE_KEY);
    }
  }, [appliedCoupon]);

  const cartSubtotal = items.reduce((sum, item) => {
    const itemPrice = item.variant.discount_price || item.variant.price || item.product.discount_price || item.product.price;
    return sum + itemPrice * item.quantity;
  }, 0);

  // Points discount: 1 Point = 1 Rupee discount (capped at subtotal after coupon)
  const availableSubtotalAfterCoupon = Math.max(0, cartSubtotal - discountAmount);
  const pointsDiscountAmount = Math.min(redeemedPoints, availableSubtotalAfterCoupon);

  // Recalculate coupon discount whenever cartSubtotal changes
  useEffect(() => {
    if (appliedCoupon) {
      DB.validateCoupon(appliedCoupon.code, cartSubtotal).then(res => {
        if (res.valid) {
          setDiscountAmount(res.discount);
        } else {
          setAppliedCoupon(null);
          setDiscountAmount(0);
        }
      });
    } else {
      setDiscountAmount(0);
    }
  }, [cartSubtotal, appliedCoupon]);

  const addToCart = (product: Product, variant: ProductVariant, quantity: number = 1) => {
    setItems(prevItems => {
      const existingIdx = prevItems.findIndex(
        i => i.product.id === product.id && i.variant.id === variant.id
      );

      if (existingIdx !== -1) {
        const updated = [...prevItems];
        const newQty = updated[existingIdx].quantity + quantity;
        if (variant.stock && newQty > variant.stock) {
          alert(`Sorry! Only ${variant.stock} units available in stock.`);
          return prevItems;
        }
        updated[existingIdx].quantity = newQty;
        return updated;
      }

      if (variant.stock && quantity > variant.stock) {
        alert(`Sorry! Only ${variant.stock} units available in stock.`);
        return prevItems;
      }

      const newItem: CartItem = {
        id: `cart-${product.id}-${variant.id}`,
        product,
        variant,
        quantity
      };
      return [...prevItems, newItem];
    });
  };

  const reorderItems = async (orderItems: Array<{ product_id: string; variant_id?: string; quantity: number }>): Promise<number> => {
    let addedCount = 0;
    const allProducts = await DB.getProducts();

    for (const item of orderItems) {
      const prod = allProducts.find(p => p.id === item.product_id);
      if (prod && prod.is_available && !prod.is_deleted) {
        const variant = prod.variants.find(v => v.id === item.variant_id) || prod.variants[0];
        if (variant && variant.stock > 0) {
          addToCart(prod, variant, item.quantity);
          addedCount++;
        }
      }
    }
    return addedCount;
  };

  const removeFromCart = (cartItemId: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    const item = items.find(i => i.id === cartItemId);
    if (item && item.variant.stock && quantity > item.variant.stock) {
      alert(`Cannot increase quantity beyond available stock (${item.variant.stock}).`);
      return;
    }
    setItems(prevItems =>
      prevItems.map(item => (item.id === cartItemId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setRedeemedPoints(0);
  };

  const applyCoupon = async (code: string): Promise<{ success: boolean; message: string }> => {
    const res = await DB.validateCoupon(code, cartSubtotal);
    if (res.valid && res.coupon) {
      setAppliedCoupon(res.coupon);
      setDiscountAmount(res.discount);
      return { success: true, message: res.message };
    }
    return { success: false, message: res.message };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
  };

  const applyLoyaltyPoints = (): { success: boolean; message: string } => {
    return { success: false, message: 'Loyalty system is disabled.' };
  };

  const removeLoyaltyPoints = () => {
    setRedeemedPoints(0);
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const calculatedShipping = customShippingFee !== null 
    ? customShippingFee 
    : (cartSubtotal >= 500 || items.length === 0 ? 0 : 40);

  const cartTotal = Math.max(0, cartSubtotal - discountAmount + calculatedShipping);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        reorderItems,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        shippingFee: calculatedShipping,
        setCustomShippingFee,
        discountAmount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        redeemedPoints,
        pointsDiscountAmount,
        applyLoyaltyPoints,
        removeLoyaltyPoints,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
