'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useCart } from '@/contexts/CartContext'
import AddToCartButton from './AddToCartButton'

interface Item {
  id: string
  name: string
  description: string | null
  price: number
  image: string | null
  available: boolean
}

interface Category {
  id: string
  name: string
  description: string | null
  items: Item[]
}

interface MenuSectionProps {
  categories: Category[]
}

export default function MenuSection({ categories }: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0]?.id || '')
  const { addItem, openCart } = useCart()

  const selectedCategoryData = categories.find(cat => cat.id === selectedCategory)

  const handleCategoryChange = (categoryId: string) => {
    if (categoryId === selectedCategory) return
    setSelectedCategory(categoryId)
  }

  // Removed handleAddToCart - now using AddToCartButton component

  const handleItemClick = (item: Item) => {
    // Create a URL-friendly slug from the item name
    const slug = item.name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    // Navigate to item page
    window.location.href = `/item/${item.id}/${slug}`
  }

  if (categories.length === 0) {
    return (
      <section id="menu" className="pt-36 pb-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-light text-gray-900 mb-8">Our Menu</h2>
          <p className="text-gray-600 text-lg">Menu items will be available soon.</p>
        </div>
      </section>
    )
  }

  return (
    <section id="menu" className="pt-36 pb-20 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-light text-gray-900 mb-4">Our Menu</h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Discover our carefully crafted selection of dishes, made with the finest ingredients
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryChange(category.id)}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-300 transform md:hover:scale-105 ${
                selectedCategory === category.id
                  ? 'bg-primary-500 text-white shadow-lg md:scale-105 ring-2 ring-primary-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Menu Items Grid - Bigger cards with fewer columns */}
        {selectedCategoryData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {selectedCategoryData.items.map((item) => (
              <div
                key={item.id}
                className="card group hover:shadow-lg transition-all duration-300 cursor-pointer transform md:hover:scale-105"
                onClick={() => handleItemClick(item)}
              >
                {/* Item Image - Fixed height container */}
                <div className="relative h-48 bg-gray-100 overflow-hidden">
                  <Image
                    src={item.image || '/placeholder-food.svg'}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover object-center md:group-hover:scale-105 transition-transform duration-300"
                    style={{
                      objectFit: 'cover',
                      width: '100%',
                      height: '100%'
                    }}
                  />
                </div>

                {/* Item Details - Separate section below image */}
                <div className="p-4 text-center">
                  <h3 className="text-base font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-1 mb-2">
                    {item.name}
                  </h3>
                  <span className="text-lg font-bold text-primary-600 block mb-4">
                    AED {item.price.toFixed(2)}
                  </span>

                  {!item.available ? (
                    <div className="text-sm text-red-600 font-medium">
                      Unavailable
                    </div>
                  ) : (
                    <div onClick={(e) => e.stopPropagation()}>
                      <AddToCartButton
                        item={{
                          id: item.id,
                          name: item.name,
                          price: item.price,
                          image: item.image,
                          available: item.available
                        }}
                        showBuyNow={false}
                        compact={true}
                        className="w-full"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedCategoryData && selectedCategoryData.items.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No items available in this category yet.</p>
          </div>
        )}
      </div>
    </section>
  )
}