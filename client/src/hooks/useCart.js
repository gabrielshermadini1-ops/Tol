import { useCallback, useEffect, useRef, useState } from 'react';

const CART_STORAGE_KEY = 'cart';

function getInitialCart() {
  const raw = localStorage.getItem(CART_STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function formatPrice(value) {
  const num = Number(value) || 0;
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

export function useCart() {
  const [cartItems, setCartItems] = useState(getInitialCart);
  const [justAddedId, setJustAddedId] = useState(null);
  const [cartPulse, setCartPulse] = useState(false);

  const buttonTimerRef = useRef(null);
  const pulseTimerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    return () => {
      if (buttonTimerRef.current) clearTimeout(buttonTimerRef.current);
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const addToCart = useCallback((product) => {
    if (!product?._id) return;

    setCartItems((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          price: Number(product.price) || 0,
          condition: product.condition,
          image: product.image,
          quantity: 1,
        },
      ];
    });

    setJustAddedId(product._id);
    if (buttonTimerRef.current) clearTimeout(buttonTimerRef.current);
    buttonTimerRef.current = setTimeout(() => {
      setJustAddedId(null);
    }, 900);

    setCartPulse(true);
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => {
      setCartPulse(false);
    }, 500);
  }, []);

  const updateQuantity = useCallback((id, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item._id === id
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((id) => {
    setCartItems((prev) => prev.filter((item) => item._id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return {
    cartItems,
    totalItems,
    totalPrice,
    justAddedId,
    cartPulse,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };
}
