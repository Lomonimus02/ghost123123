'use client'

import { useState, useEffect } from 'react'
import { useCart } from '@/contexts/CartContext'

interface Item {
  id: string
  name: string
  price: number
  image: string | null
  available: boolean
}

interface AddToCartButtonProps {
  item: Item
  className?: string
  showBuyNow?: boolean
  compact?: boolean
}

export default function AddToCartButton({ item, className = '', showBuyNow = true, compact = false }: AddToCartButtonProps) {
  const [isAdding, setIsAdding] = useState(false)
  const { state, addItem, removeItem, updateQuantity, openCart } = useCart()

  // Get current quantity of this item in cart
  const cartItem = state.items.find(cartItem => cartItem.id === item.id)
  const currentQuantity = cartItem ? cartItem.quantity : 0
  const showQuantity = currentQuantity > 0

  const handleAddToCart = async () => {
    if (!item.available) return

    setIsAdding(true)

    try {
      // Add one item to cart
      addItem({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image
      })

    } catch (error) {
      console.error('Error adding to cart:', error)
    } finally {
      setIsAdding(false)
    }
  }

  const handleIncrement = () => {
    if (!item.available) return

    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image
    })
  }

  const handleDecrement = () => {
    if (currentQuantity > 1) {
      // Decrease quantity by 1
      updateQuantity(item.id, currentQuantity - 1)
    } else if (currentQuantity === 1) {
      // Remove item completely when quantity reaches 0
      removeItem(item.id)
    }
  }

  const handleBuyNow = async () => {
    if (currentQuantity === 0) {
      await handleAddToCart()
    }
    // Small delay to let the cart update, then open it
    setTimeout(() => {
      openCart()
    }, 100)
  }

  if (!item.available) {
    return (
      <div className={`${className}`}>
        <button
          disabled
          className="w-full bg-gray-300 text-gray-500 font-medium py-3 px-6 rounded-lg cursor-not-allowed"
        >
          Currently Unavailable
        </button>
      </div>
    )
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Action Buttons with overlay quantity picker */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Add to Cart Button with overlay quantity picker */}
        <div className="w-full sm:flex-1 relative">
          <button
            onClick={handleAddToCart}
            disabled={isAdding}
            className={`w-full bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
              compact ? 'text-sm py-2 px-4' : ''
            }`}
            style={{
              height: compact ? '40px' : '48px',
              minHeight: compact ? '40px' : '48px'
            }}
          >
            {isAdding ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Adding...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m0 0h8.5" />
                </svg>
                Add to Cart
              </>
            )}
          </button>

          {/* Quantity Picker - Overlays the button text with horizontal slide */}
          <div className={`absolute inset-0 bg-primary-400 rounded-lg flex items-center justify-center transition-all duration-400 ease-out ${
            compact ? 'px-2' : 'px-4'
          } ${
            showQuantity ? 'opacity-100 transform translate-x-0' : 'opacity-0 transform translate-x-full pointer-events-none'
          }`}>
            <button
              onClick={handleDecrement}
              className={`rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors ${
                compact ? 'w-6 h-6' : 'w-8 h-8'
              }`}
              title={currentQuantity === 1 ? "Remove from cart" : "Decrease quantity"}
            >
              <svg className={`text-white ${compact ? 'w-3 h-3' : 'w-4 h-4'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>

            <span className={`flex-1 text-center font-semibold text-white ${compact ? 'text-sm' : ''}`}>{currentQuantity}</span>

            <button
              onClick={handleIncrement}
              className={`rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors ${
                compact ? 'w-6 h-6' : 'w-8 h-8'
              }`}
              title="Increase quantity"
            >
              <svg className={`text-white ${compact ? 'w-3 h-3' : 'w-4 h-4'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Buy Now Button - Only show if showBuyNow is true */}
        {showBuyNow && (
          <button
            onClick={handleBuyNow}
            disabled={isAdding}
            className="w-full sm:flex-1 bg-gray-800 hover:bg-gray-900 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ height: '48px', minHeight: '48px' }}
          >
            {isAdding ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Processing...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Buy Now
              </>
            )}
          </button>
        )}
      </div>

      {/* Removed Total Price Display */}
    </div>
  )
}
