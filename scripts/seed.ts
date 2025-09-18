import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create admin if doesn't exist
  const existingAdmin = await prisma.admin.findFirst()
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin123', 12)
    await prisma.admin.create({
      data: {
        email: 'admin@bakedealers.com',
        password: hashedPassword,
        name: 'Admin'
      }
    })
    console.log('✅ Admin created')
  }

  // Create categories
  const foodCategory = await prisma.category.upsert({
    where: { name: 'Food' },
    update: {},
    create: {
      name: 'Food',
      description: 'Delicious main dishes and appetizers'
    }
  })

  const drinksCategory = await prisma.category.upsert({
    where: { name: 'Drinks' },
    update: {},
    create: {
      name: 'Drinks',
      description: 'Refreshing beverages and cocktails'
    }
  })

  const dessertsCategory = await prisma.category.upsert({
    where: { name: 'Desserts' },
    update: {},
    create: {
      name: 'Desserts',
      description: 'Sweet treats and desserts'
    }
  })

  console.log('✅ Categories created')

  // Sample food items
  const sampleItems = [
    {
      name: 'Truffle Pasta',
      description: 'Handmade pasta with black truffle, parmesan, and fresh herbs',
      price: 28.99,
      image: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=500&h=300&fit=crop',
      categoryId: foodCategory.id,
      available: true
    },
    {
      name: 'Grilled Salmon',
      description: 'Atlantic salmon with lemon butter sauce and seasonal vegetables',
      price: 32.99,
      image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&h=300&fit=crop',
      categoryId: foodCategory.id,
      available: true
    },
    {
      name: 'Wagyu Beef Steak',
      description: 'Premium wagyu beef with roasted potatoes and red wine reduction',
      price: 65.99,
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&h=300&fit=crop',
      categoryId: foodCategory.id,
      available: true
    },
    {
      name: 'Craft Beer Selection',
      description: 'Local craft beer selection - ask your server for today\'s options',
      price: 8.99,
      image: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=500&h=300&fit=crop',
      categoryId: drinksCategory.id,
      available: true
    },
    {
      name: 'Signature Cocktail',
      description: 'House special cocktail with premium spirits and fresh ingredients',
      price: 14.99,
      image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=500&h=300&fit=crop',
      categoryId: drinksCategory.id,
      available: true
    },
    {
      name: 'Chocolate Lava Cake',
      description: 'Warm chocolate cake with molten center, served with vanilla ice cream',
      price: 12.99,
      image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&h=300&fit=crop',
      categoryId: dessertsCategory.id,
      available: true
    },
    {
      name: 'Tiramisu',
      description: 'Classic Italian dessert with coffee-soaked ladyfingers and mascarpone',
      price: 9.99,
      image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=500&h=300&fit=crop',
      categoryId: dessertsCategory.id,
      available: true
    }
  ]

  for (const item of sampleItems) {
    const existingItem = await prisma.item.findFirst({
      where: { name: item.name }
    })
    
    if (!existingItem) {
      await prisma.item.create({
        data: item
      })
    }
  }

  console.log('✅ Sample items created')
  console.log('🎉 Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })