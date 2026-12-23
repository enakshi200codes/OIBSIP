
import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("crust-co-cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("crust-co-cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (pizza) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === pizza.id
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === pizza.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentItems, { ...pizza, quantity: 1 }];
    });
  };

  const decreaseQuantity = (id) => {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const cartCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const toggleCart = () => {
    setIsCartOpen((current) => !current);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        decreaseQuantity,
        clearCart,
        cartCount,
        isCartOpen,
        toggleCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
