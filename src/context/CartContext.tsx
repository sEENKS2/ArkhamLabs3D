'use client'

import { createContext, useContext, useState, useEffect } from 'react'

export interface CartItem {
  id: string               // Puede ser el ID de la variante o el ID de la cotización
  nombre: string
  precio: number
  cantidad: number
  tipo: 'catalogo' | 'cotizacion' // Para diferenciar en la base de datos después
  detalles?: string        // Material/Color
}

interface CartContextType {
  cart: CartItem[]
  addToCart: (item: CartItem) => void
  removeFromCart: (id: string) => void
  clearCart: () => void
  cartTotal: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])

  // Cargar el carrito desde localStorage al iniciar la app
  useEffect(() => {
    const savedCart = localStorage.getItem('arkham_cart')
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart))
      } catch (e) {
        console.error("Error al parsear el carrito", e)
      }
    }
  }, [])

  // Guardar en localStorage cada vez que cambia el carrito
  useEffect(() => {
    localStorage.setItem('arkham_cart', JSON.stringify(cart))
  }, [cart])

  const addToCart = (newItem: CartItem) => {
    setCart((prevCart) => {
      const exists = prevCart.find((item) => item.id === newItem.id)
      if (exists) {
        // Si ya existe (aplica a productos fijos), sumamos cantidad
        return prevCart.map((item) =>
          item.id === newItem.id ? { ...item, cantidad: item.cantidad + newItem.cantidad } : item
        )
      }
      // Si es nuevo (como una cotización única), lo agregamos
      return [...prevCart, newItem]
    })
  }

  const removeFromCart = (id: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id))
  }

  const clearCart = () => setCart([])

  const cartTotal = cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0)

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, cartTotal }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart debe usarse dentro de un CartProvider')
  return context
}