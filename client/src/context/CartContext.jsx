import { createContext, useState } from 'react';

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  function addToCart(dish) {
    const alreadyAdded = cartItems.some((item) => item.id === dish.id);
    if (!alreadyAdded) {
      setCartItems([...cartItems, dish]);
    }
  }

  function removeFromCart(id) {
    setCartItems(cartItems.filter((item) => item.id !== id));
  }

  function clearCart() {
    setCartItems([]);
  }

  function isInCart(id) {
    return cartItems.some((item) => item.id === id);
  }

  const totalAmount = cartItems.reduce((sum, item) => sum + Number(item.price), 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
