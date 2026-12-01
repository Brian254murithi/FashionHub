import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import type { Cart, CartItem, Product } from '@/types'
import {
  getCart,
  addToCart as addToCartApi,
  updateCartItem as updateCartItemApi,
  removeCartItem as removeCartItemApi,
  clearCart as clearCartApi,
} from '@/services/products'

interface CartContextType {
  cart: Cart | null
  isLoading: boolean
  itemCount: number
  fetchCart: () => Promise<void>
  addItem: (product: Product, size?: string, color?: string, quantity?: number) => Promise<void>
  updateItem: (itemId: number, quantity: number) => Promise<void>
  removeItem: (itemId: number) => Promise<void>
  clearCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const fetchCart = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await getCart()
      setCart(response.data)
    } catch (error) {
      console.error('Failed to fetch cart', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const addItem = useCallback(async (
    product: Product,
    size: string = '',
    color: string = '',
    quantity: number = 1
  ) => {
    try {
      const response = await addToCartApi({
        product: product.id,
        size,
        color,
        quantity,
      })
      setCart(response.data)
    } catch (error) {
      console.error('Failed to add to cart', error)
      throw error
    }
  }, [])

  const updateItem = useCallback(async (itemId: number, quantity: number) => {
    try {
      const response = await updateCartItemApi({ item_id: itemId, quantity })
      setCart(response.data)
    } catch (error) {
      console.error('Failed to update cart item', error)
    }
  }, [])

  const removeItem = useCallback(async (itemId: number) => {
    try {
      const response = await removeCartItemApi({ item_id: itemId })
      setCart(response.data)
    } catch (error) {
      console.error('Failed to remove cart item', error)
    }
  }, [])

  const clearCart = useCallback(async (): Promise<void> => {
    try {
      await clearCartApi()
      setCart(null)
    } catch (error) {
      console.error('Failed to clear cart', error)
    }
  }, [])

  const itemCount = cart?.item_count ?? 0

  return (
    <CartContext.Provider value={{
      cart,
      isLoading,
      itemCount,
      fetchCart,
      addItem,
      updateItem,
      removeItem,
      clearCart,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
