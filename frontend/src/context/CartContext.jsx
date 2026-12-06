import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CART_STORAGE_KEY } from '../utils/constants';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const readCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const toCartItem = (food, quantity) => ({
  foodId: food.id || food.foodId,
  name: food.name,
  price: Number(food.price),
  imageUrl: food.imageUrl || null,
  slug: food.slug,
  available: food.available !== false,
  availableQuantity:
    typeof food.availableQuantity === 'number' ? food.availableQuantity : 99,
  quantity,
});

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readCart);
  const { success, error } = useToast();

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback(
    (food, quantity = 1) => {
      if (food.available === false) {
        error(`"${food.name}" is currently unavailable`);
        return;
      }
      const max = typeof food.availableQuantity === 'number' ? food.availableQuantity : 99;
      setItems((current) => {
        const existing = current.find((item) => item.foodId === (food.id || food.foodId));
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, max);
          return current.map((item) =>
            item.foodId === existing.foodId ? { ...item, quantity: nextQty } : item
          );
        }
        return [...current, toCartItem(food, Math.min(quantity, max))];
      });
      success(`"${food.name}" added to cart`);
    },
    [success, error]
  );

  const updateQuantity = useCallback((foodId, quantity) => {
    setItems((current) =>
      current
        .map((item) => {
          if (item.foodId !== foodId) return item;
          const max = item.availableQuantity || 99;
          const next = Math.max(0, Math.min(quantity, max));
          return { ...item, quantity: next };
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const increment = useCallback((foodId) => {
    setItems((current) =>
      current.map((item) => {
        if (item.foodId !== foodId) return item;
        const max = item.availableQuantity || 99;
        return { ...item, quantity: Math.min(item.quantity + 1, max) };
      })
    );
  }, []);

  const decrement = useCallback((foodId) => {
    setItems((current) =>
      current
        .map((item) =>
          item.foodId === foodId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((foodId) => {
    setItems((current) => current.filter((item) => item.foodId !== foodId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => Number(items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      addItem,
      updateQuantity,
      increment,
      decrement,
      removeItem,
      clearCart,
    }),
    [items, itemCount, subtotal, addItem, updateQuantity, increment, decrement, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};

export default CartContext;
