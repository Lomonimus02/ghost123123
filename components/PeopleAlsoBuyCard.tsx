'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import AddToCartButton from './AddToCartButton'

interface Item {
  id: string
  name: string
  price: number
  image: string | null
  available: boolean
}

interface PeopleAlsoBuyCardProps {
  item: Item
}

export default function PeopleAlsoBuyCard({ item }: PeopleAlsoBuyCardProps) {
  const router = useRouter()

  const handleImageClick = () => {
    const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    router.push(`/item/${item.id}/${slug}`)
  }

  return (
    <div className="group bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transform md:hover:scale-105 transition-all duration-300 hover:shadow-md">
      {/* Item Image - Clickable */}
      <div 
        className="relative h-40 bg-gray-100 overflow-hidden cursor-pointer"
        onClick={handleImageClick}
      >
        <Image
          src={item.image || '/placeholder-food.svg'}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
          className="object-cover object-center md:group-hover:scale-105 transition-transform duration-300"
          style={{ 
            objectFit: 'cover',
            width: '100%',
            height: '100%'
          }}
        />
      </div>

      {/* Item Details */}
      <div className="p-4 text-center">
        <h3 className="text-sm font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-1 mb-2">
          {item.name}
        </h3>
        <span className="text-base font-bold text-primary-600 block mb-3">
          AED {item.price.toFixed(2)}
        </span>
        
        {/* Add to Cart Button with Quantity Picker - Menu card style */}
        <AddToCartButton
          item={item}
          showBuyNow={false}
          className="w-full"
          compact={true}
        />
      </div>
    </div>
  )
}
