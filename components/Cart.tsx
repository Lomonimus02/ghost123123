'use client'

import { useCart } from '@/contexts/CartContext'
import Image from 'next/image'
import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import UnifiedImage from './UnifiedImage'

export default function Cart() {
  const { state, removeItem, updateQuantity, clearCart, closeCart, getTotalPrice } = useCart()
  const [isAnimating, setIsAnimating] = useState(false)
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  useEffect(() => {
    if (state.isOpen) {
      // Prevent body scroll when cart is open
      document.body.style.overflow = 'hidden'
      document.body.style.paddingRight = '0px' // Prevent layout shift

      // Fix for mobile browsers - ensure cart spans full viewport height
      const updateCartHeight = () => {
        const cartElements = document.querySelectorAll('.cart-sidebar, .cart-sidebar-fixed')
        cartElements.forEach((cart) => {
          const element = cart as HTMLElement
          const viewportHeight = window.innerHeight
          element.style.height = `${viewportHeight}px`
          element.style.minHeight = `${viewportHeight}px`
          element.style.maxHeight = `${viewportHeight}px`
        })
      }

      // Set initial height
      updateCartHeight()

      // Update on resize (for mobile orientation changes)
      window.addEventListener('resize', updateCartHeight)
      window.addEventListener('orientationchange', updateCartHeight)

      return () => {
        window.removeEventListener('resize', updateCartHeight)
        window.removeEventListener('orientationchange', updateCartHeight)
      }
    } else {
      // Restore body scroll when cart is closed
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
    }

    return () => {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
    }
  }, [state.isOpen])

  const handleQuantityChange = (id: string, newQuantity: number) => {
    setIsAnimating(true)
    setTimeout(() => setIsAnimating(false), 200)
    updateQuantity(id, newQuantity)
  }

  const handleRemoveItem = (id: string) => {
    setIsAnimating(true)
    setTimeout(() => {
      removeItem(id)
      setIsAnimating(false)
    }, 200)
  }

  const handlePlaceOrder = async () => {
    if (state.items.length === 0) return

    setIsPlacingOrder(true)

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: state.items
        }),
      })

      const data = await response.json()

      if (response.ok) {
        // Show success message
        alert(`Order placed successfully! Order #${data.order.orderNumber}`)

        // Clear cart and close
        clearCart()
        closeCart()
      } else {
        alert(`Failed to place order: ${data.message}`)
      }
    } catch (error) {
      console.error('Error placing order:', error)
      alert('Failed to place order. Please try again.')
    } finally {
      setIsPlacingOrder(false)
    }
  }

  if (!state.isOpen || !mounted) return null

  const cartContent = (
    <div className="cart-portal-container">
      {/* Backdrop */}
      <div
        className="cart-backdrop"
        onClick={closeCart}
        aria-label="Close cart"
      />

      {/* Cart Sidebar */}
      <div
        className="cart-sidebar-fixed"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
      >
        <div className="cart-content">
          {/* Header */}
          <div className="cart-header">
            <h2 id="cart-title" className="text-xl font-semibold text-gray-900">Your Order</h2>
            <button
              onClick={closeCart}
              className="cart-close-button"
              aria-label="Close cart"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Cart Items */}
          <div className="cart-items-container">
            {state.items.length === 0 ? (
              <div className="cart-empty">
                <div className="text-gray-400 text-6xl mb-4">🛒</div>
                <p className="text-gray-500 text-lg">Your cart is empty</p>
                <p className="text-gray-400 text-sm mt-2">Add some delicious items to get started!</p>
              </div>
            ) : (
              <div className={`cart-items-list ${isAnimating ? 'opacity-70 scale-95' : 'opacity-100 scale-100'}`}>
                {state.items.map((item) => (
                  <div key={item.id} className="cart-item">
                    {/* Item Image */}
                    <div className="relative w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={item.image || '/placeholder-food.svg'}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover object-center"
                        style={{
                          objectFit: 'cover',
                          width: '100%',
                          height: '100%'
                        }}
                      />
                    </div>

                    {/* Item Details */}
                    <div className="cart-item-details">
                      <h3 className="font-medium text-gray-900 truncate">{item.name}</h3>
                      <p className="text-primary-600 font-semibold">AED {item.price.toFixed(2)}</p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="cart-item-controls">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        className="cart-quantity-button"
                        aria-label="Decrease quantity"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                        </svg>
                      </button>

                      <span className="cart-quantity">{item.quantity}</span>

                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        className="cart-quantity-button"
                        aria-label="Increase quantity"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="cart-remove-button"
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {state.items.length > 0 && (
            <div className="cart-footer">
              {/* Total */}
              <div className="cart-total">
                <span>Total:</span>
                <span className="text-primary-600">AED {getTotalPrice().toFixed(2)}</span>
              </div>

              {/* Actions */}
              <div className="cart-actions">
                <button
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder}
                  className="cart-checkout-button"
                >
                  {isPlacingOrder ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Placing Order...
                    </>
                  ) : (
                    'Place Order'
                  )}
                </button>
                <button
                  onClick={clearCart}
                  className="cart-clear-button"
                  disabled={isPlacingOrder}
                >
                  Clear Cart
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return createPortal(cartContent, document.body)
}