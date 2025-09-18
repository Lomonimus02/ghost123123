import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, description, price, image, categoryId, available } = body

    if (!name || !price || !categoryId) {
      return NextResponse.json(
        { message: 'Name, price, and category are required' },
        { status: 400 }
      )
    }

    const item = await prisma.item.create({
      data: {
        name,
        description: description || null,
        price: parseFloat(price),
        image: image || null,
        categoryId,
        available: available !== undefined ? available : true
      },
      include: {
        category: true
      }
    })

    return NextResponse.json(item)
  } catch (error) {
    console.error('Create item error:', error)
    return NextResponse.json(
      { message: 'Failed to create item' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const items = await prisma.item.findMany({
      include: {
        category: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(items)
  } catch (error) {
    console.error('Get items error:', error)
    return NextResponse.json(
      { message: 'Failed to fetch items' },
      { status: 500 }
    )
  }
}