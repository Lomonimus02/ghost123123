import { prisma } from '@/lib/db'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import AddToCartButton from '@/components/AddToCartButton'
import UnifiedImage from '@/components/UnifiedImage'
import PeopleAlsoBuyCard from '@/components/PeopleAlsoBuyCard'

interface ItemPageProps {
  params: {
    id: string
    slug: string
  }
}

async function getItem(id: string) {
  try {
    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        category: true
      }
    })
    return item
  } catch (error) {
    console.error('Error fetching item:', error)
    return null
  }
}

// Removed getRelatedItems - we'll only use People Also Buy now

// Category compatibility scores (how well categories pair together)
const CATEGORY_PAIRING_SCORES: Record<string, Record<string, number>> = {
  'food': {
    'drinks': 0.9,
    'desserts': 0.7,
    'food': 0.3  // Same category gets lower score
  },
  'drinks': {
    'food': 0.9,
    'desserts': 0.6,
    'drinks': 0.2
  },
  'desserts': {
    'drinks': 0.8,  // Coffee/tea with dessert
    'food': 0.4,
    'desserts': 0.2
  }
}

// Calculate price compatibility (items in similar price range pair better)
function calculatePriceCompatibility(currentPrice: number, targetPrice: number): number {
  const ratio = Math.min(currentPrice, targetPrice) / Math.max(currentPrice, targetPrice)

  if (ratio >= 0.7) return 1.0      // Very similar prices
  if (ratio >= 0.5) return 0.8      // Somewhat similar
  if (ratio >= 0.3) return 0.5      // Different but acceptable
  return 0.2                        // Very different prices
}

// Get category compatibility score
function getCategoryCompatibility(currentCategory: string, targetCategory: string): number {
  const current = currentCategory.toLowerCase()
  const target = targetCategory.toLowerCase()

  return CATEGORY_PAIRING_SCORES[current]?.[target] || 0.1
}

// Calculate overall recommendation score for an item
function calculateRecommendationScore(currentItem: any, targetItem: any): number {
  const categoryScore = getCategoryCompatibility(currentItem.category.name, targetItem.category.name)
  const priceScore = calculatePriceCompatibility(currentItem.price, targetItem.price)

  // Weighted scoring: 60% category compatibility, 40% price compatibility
  return (categoryScore * 0.6) + (priceScore * 0.4)
}

async function getPeopleAlsoBuyItems(currentItem: any, currentItemId: string) {
  try {
    // Get all available items except the current one
    const allItems = await prisma.item.findMany({
      where: {
        id: { not: currentItemId },
        available: true
      },
      include: {
        category: true
      }
    })

    // Score each item and sort by recommendation score
    const scoredItems = allItems.map(item => ({
      item,
      score: calculateRecommendationScore(currentItem, item)
    }))

    // Sort by score (highest first) and take top 8 candidates
    const topCandidates = scoredItems
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)

    // Ensure at least one drink is always included (unless current item is a drink)
    const diverseItems = []
    const categoryCount: Record<string, number> = {}
    let hasDrink = false

    // First, try to add a drink if current item is not a drink
    if (currentItem.category.name.toLowerCase() !== 'drinks') {
      // Look for drinks in top candidates first
      let bestDrink = topCandidates.find(candidate =>
        candidate.item.category.name.toLowerCase() === 'drinks'
      )

      // If no drinks in top candidates, get any available drink
      if (!bestDrink) {
        const anyDrink = allItems.find(item =>
          item.category.name.toLowerCase() === 'drinks'
        )
        if (anyDrink) {
          bestDrink = { item: anyDrink, score: 0.5 } // Give it a decent score
        }
      }

      if (bestDrink) {
        diverseItems.push(bestDrink.item)
        categoryCount['drinks'] = 1
        hasDrink = true
        console.log('✅ Added drink:', bestDrink.item.name)
      } else {
        console.log('❌ No drinks found at all')
      }
    } else {
      console.log('ℹ️ Current item is a drink, skipping drink requirement')
    }

    // Then fill remaining slots with other items
    for (const candidate of topCandidates) {
      const categoryName = candidate.item.category.name.toLowerCase()
      const currentCount = categoryCount[categoryName] || 0

      // Skip if already added or if we have enough items
      if (diverseItems.some(item => item.id === candidate.item.id) || diverseItems.length >= 4) {
        continue
      }

      // Limit to max 2 items per category (except drinks which can have 1 guaranteed)
      const maxPerCategory = categoryName === 'drinks' ? 1 : 2
      if (currentCount < maxPerCategory) {
        diverseItems.push(candidate.item)
        categoryCount[categoryName] = currentCount + 1
      }
    }

    return diverseItems
  } catch (error) {
    console.error('Error fetching people also buy items:', error)
    return []
  }
}

export default async function ItemPage({ params }: ItemPageProps) {
  const item = await getItem(params.id)

  if (!item) {
    notFound()
  }

  const peopleAlsoBuyItems = await getPeopleAlsoBuyItems(item, item.id)

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      <main className="pt-32 pb-16">
        <div className="max-w-6xl mx-auto px-6">
          {/* Back to Menu Button */}
          <div className="mb-8">
            <Link
              href="/#menu"
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Menu
            </Link>
          </div>

          {/* Item Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Item Image - Responsive square container with cover fit */}
            <div className="relative w-full max-w-md mx-auto lg:mx-0 aspect-square bg-gray-100 rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              <Image
                src={item.image || '/placeholder-food.svg'}
                alt={item.name}
                fill
                sizes="(max-width: 768px) 90vw, (max-width: 1024px) 50vw, 400px"
                className="object-cover object-center"
                style={{
                  objectFit: 'cover',
                  width: '100%',
                  height: '100%'
                }}
                priority
                quality={95}
              />
            </div>

            {/* Item Information - Aligned to top */}
            <div>
              <div className="mb-8">
                {item.category && (
                  <span className="inline-block px-3 py-1 bg-primary-100 text-primary-700 text-sm font-medium rounded-full mb-4">
                    {item.category.name}
                  </span>
                )}

                <h1 className="text-4xl md:text-5xl font-light text-gray-900 mb-4">
                  {item.name}
                </h1>

                <div className="text-3xl font-bold text-primary-600 mb-6">
                  AED {item.price.toFixed(2)}
                </div>

                {item.description && (
                  <p className="text-gray-600 text-lg leading-relaxed">
                    {item.description}
                  </p>
                )}

                {!item.available && (
                  <div className="mt-4 inline-block px-4 py-2 bg-red-100 text-red-600 font-medium rounded-lg">
                    Currently Unavailable
                  </div>
                )}
              </div>

              {/* Actions */}
              {item.available && (
                <AddToCartButton item={item} />
              )}
            </div>
          </div>



          {/* People Also Buy Section */}
          {peopleAlsoBuyItems.length > 0 && (
            <div className="mt-20">
              <h2 className="text-3xl font-light text-gray-900 mb-8 text-center">
                People also buy
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {peopleAlsoBuyItems.map((alsoBuyItem) => (
                  <PeopleAlsoBuyCard
                    key={alsoBuyItem.id}
                    item={{
                      id: alsoBuyItem.id,
                      name: alsoBuyItem.name,
                      price: alsoBuyItem.price,
                      image: alsoBuyItem.image,
                      available: alsoBuyItem.available
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export async function generateMetadata({ params }: ItemPageProps) {
  const item = await getItem(params.id)
  
  if (!item) {
    return {
      title: 'Item Not Found - Bakedealers',
      description: 'The requested item could not be found.'
    }
  }

  return {
    title: `${item.name} - Bakedealers`,
    description: item.description || `Order ${item.name} from Bakedealers restaurant. AED ${item.price.toFixed(2)}`,
    openGraph: {
      title: `${item.name} - Bakedealers`,
      description: item.description || `Order ${item.name} from Bakedealers restaurant. AED ${item.price.toFixed(2)}`,
      images: item.image ? [{ url: item.image }] : [],
    },
  }
}
