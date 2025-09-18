import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db'

export async function POST() {
  try {
    // Check if admin already exists
    const existingAdmin = await prisma.admin.findFirst()
    
    if (existingAdmin) {
      return NextResponse.json(
        { message: 'Admin already exists' },
        { status: 400 }
      )
    }

    // Create default admin
    const hashedPassword = await bcrypt.hash('admin123', 12)
    
    const admin = await prisma.admin.create({
      data: {
        email: 'admin@bakedealers.com',
        password: hashedPassword,
        name: 'Admin'
      }
    })

    // Create default categories
    const foodCategory = await prisma.category.create({
      data: {
        name: 'Food',
        description: 'Delicious main dishes and appetizers'
      }
    })

    const drinksCategory = await prisma.category.create({
      data: {
        name: 'Drinks',
        description: 'Refreshing beverages and cocktails'
      }
    })

    const dessertsCategory = await prisma.category.create({
      data: {
        name: 'Desserts',
        description: 'Sweet treats and desserts'
      }
    })

    return NextResponse.json({
      message: 'Admin setup completed successfully',
      admin: {
        email: admin.email,
        name: admin.name
      },
      categories: [foodCategory.name, drinksCategory.name, dessertsCategory.name]
    })
  } catch (error) {
    console.error('Setup error:', error)
    return NextResponse.json(
      { message: 'Setup failed' },
      { status: 500 }
    )
  }
}