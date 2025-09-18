import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// Telegram configuration
const TELEGRAM_BOT_TOKEN = '8362107733:AAG2U4apY3wQmxvn7Ze0T25LScHhP0nHa4w'
const TELEGRAM_CHAT_IDS = ['1203146294'] // Can add more chat IDs later

// Generate unique order number
function generateOrderNumber(): string {
  const timestamp = Date.now().toString().slice(-6) // Last 6 digits of timestamp
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `ORD-${timestamp}${random}`
}

// Send message to Telegram
async function sendToTelegram(message: string) {
  const promises = TELEGRAM_CHAT_IDS.map(async (chatId) => {
    try {
      const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'HTML'
        }),
      })
      
      if (!response.ok) {
        console.error(`Failed to send to Telegram chat ${chatId}:`, await response.text())
      }
    } catch (error) {
      console.error(`Error sending to Telegram chat ${chatId}:`, error)
    }
  })
  
  await Promise.all(promises)
}

// Format order for Telegram message
function formatOrderMessage(order: any): string {
  const itemsList = order.items.map((orderItem: any) => 
    `• ${orderItem.item.name} x${orderItem.quantity} - AED ${(orderItem.price * orderItem.quantity).toFixed(2)}`
  ).join('\n')

  return `🍽️ <b>NEW ORDER RECEIVED</b>

📋 <b>Order #${order.orderNumber}</b>
💰 <b>Total: AED ${order.totalAmount.toFixed(2)}</b>
🕐 <b>Time:</b> ${new Date(order.createdAt).toLocaleString('en-AE', { 
  timeZone: 'Asia/Dubai',
  dateStyle: 'short',
  timeStyle: 'short'
})}

📝 <b>Items:</b>
${itemsList}

✅ Please confirm this order when ready to prepare.`
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { items } = body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { message: 'Items are required' },
        { status: 400 }
      )
    }

    // Generate unique order number
    const orderNumber = generateOrderNumber()

    // Calculate total amount from cart items (since DB might not be available)
    let totalAmount = 0
    const orderItems = items.map((cartItem: any) => {
      const itemTotal = cartItem.price * cartItem.quantity
      totalAmount += itemTotal

      return {
        itemId: cartItem.id,
        quantity: cartItem.quantity,
        price: cartItem.price,
        name: cartItem.name
      }
    })

    // Try to save to database, but continue even if it fails
    let order = null
    try {
      // Validate items exist and are available
      const itemIds = items.map((item: any) => item.id)
      const dbItems = await prisma.item.findMany({
        where: {
          id: { in: itemIds },
          available: true
        }
      })

      if (dbItems.length === itemIds.length) {
        // Create order in database
        order = await prisma.order.create({
          data: {
            orderNumber,
            totalAmount,
            items: {
              create: orderItems.map(item => ({
                itemId: item.itemId,
                quantity: item.quantity,
                price: item.price
              }))
            }
          },
          include: {
            items: {
              include: {
                item: true
              }
            }
          }
        })
      }
    } catch (dbError) {
      console.log('Database not available, continuing with Telegram notification only')
    }

    // Create order object for Telegram (with or without database)
    const orderForTelegram = order || {
      orderNumber,
      totalAmount,
      createdAt: new Date(),
      items: orderItems.map(item => ({
        item: { name: item.name },
        quantity: item.quantity,
        price: item.price
      }))
    }

    // Send to Telegram
    const telegramMessage = formatOrderMessage(orderForTelegram)
    await sendToTelegram(telegramMessage)

    return NextResponse.json({
      success: true,
      order: {
        id: order?.id || 'temp-' + orderNumber,
        orderNumber: orderNumber,
        totalAmount: totalAmount,
        status: 'pending',
        createdAt: new Date()
      }
    })

  } catch (error) {
    console.error('Create order error:', error)
    return NextResponse.json(
      { message: 'Failed to create order' },
      { status: 500 }
    )
  }
}
