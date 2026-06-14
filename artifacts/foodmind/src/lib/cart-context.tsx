import React, { createContext, useContext, useEffect, useState } from "react";
import { MenuItem } from "@workspace/api-client-react";

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

interface CartState {
  truckId: number | null;
  items: CartItem[];
}

interface CartContextType {
  cart: CartState;
  addToCart: (truckId: number, item: MenuItem, quantity: number) => void;
  removeFromCart: (itemId: number) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState>(() => {
    try {
      const saved = localStorage.getItem("foodmind-cart");
      return saved ? JSON.parse(saved) : { truckId: null, items: [] };
    } catch {
      return { truckId: null, items: [] };
    }
  });

  useEffect(() => {
    localStorage.setItem("foodmind-cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (truckId: number, item: MenuItem, quantity: number) => {
    setCart((prev) => {
      // If adding from a different truck, clear existing cart
      if (prev.truckId !== null && prev.truckId !== truckId) {
        return {
          truckId,
          items: [{ menuItem: item, quantity }],
        };
      }

      const existingItem = prev.items.find((i) => i.menuItem.id === item.id);
      
      if (existingItem) {
        return {
          truckId,
          items: prev.items.map((i) =>
            i.menuItem.id === item.id
              ? { ...i, quantity: i.quantity + quantity }
              : i
          ),
        };
      }

      return {
        truckId,
        items: [...prev.items, { menuItem: item, quantity }],
      };
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart((prev) => {
      const newItems = prev.items.filter((i) => i.menuItem.id !== itemId);
      return {
        truckId: newItems.length === 0 ? null : prev.truckId,
        items: newItems,
      };
    });
  };

  const updateQuantity = (itemId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    
    setCart((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.menuItem.id === itemId ? { ...i, quantity } : i
      ),
    }));
  };

  const clearCart = () => {
    setCart({ truckId: null, items: [] });
  };

  const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.items.reduce(
    (sum, item) => sum + item.menuItem.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
