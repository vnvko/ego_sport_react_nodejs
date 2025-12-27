import { createContext, useEffect, useMemo, useState } from "react";

export const CartContext = createContext(null);
const LS_KEY = "shoe_cart_v1";

export default function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) setItems(JSON.parse(raw));
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1, selectedSize = null) => {
    setItems((prev) => {
      const size = selectedSize || product.sizes?.[0] || null;
      const idx = prev.findIndex((x) => x.id === product.id && x.selectedSize === size);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
        return copy;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          original_price: product.original_price,
          image: product.images?.[0] || product.image || '/placeholder.jpg',
          selectedSize: size,
          quantity: quantity,
        },
      ];
    });
  };

  const removeItem = (productId, size) => {
    setItems((prev) => prev.filter((x) => !(x.id === productId && x.selectedSize === size)));
  };

  const setQty = (productId, size, qty) => {
    setItems((prev) =>
      prev.map((x) =>
        x.id === productId && x.selectedSize === size ? { ...x, quantity: Math.max(1, qty) } : x
      )
    );
  };

  const clear = () => setItems([]);

  const totalQty = items.reduce((s, x) => s + (x.quantity || x.qty || 0), 0);
  const totalPrice = items.reduce((s, x) => s + (x.quantity || x.qty || 0) * (x.price || 0), 0);

  // Alias methods for compatibility
  const cart = { items };
  const updateQuantity = (productId, size, quantity) => setQty(productId, size, quantity);
  const removeFromCart = (productId, size) => removeItem(productId, size);
  const getCartTotal = () => totalPrice;
  const clearCart = clear;

  const value = useMemo(
    () => ({ 
      cart,
      items, 
      addToCart, 
      removeItem, 
      setQty, 
      clear, 
      totalQty, 
      totalPrice,
      updateQuantity,
      removeFromCart,
      getCartTotal,
      clearCart
    }),
    [items, totalQty, totalPrice]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
