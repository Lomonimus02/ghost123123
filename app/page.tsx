import { prisma } from '@/lib/db'
import Navigation from '@/components/Navigation'
import MenuSection from '@/components/MenuSection'
import Footer from '@/components/Footer'

async function getMenuData() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        items: {
          where: {
            available: true
          },
          orderBy: {
            name: 'asc'
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    })
    return categories
  } catch (error) {
    console.error('Error fetching menu data:', error)
    return []
  }
}

export default async function Home() {
  const categories = await getMenuData()

  return (
    <main className="min-h-screen">
      <Navigation />
      <MenuSection categories={categories} />
      <Footer />
    </main>
  )
}