import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import AdminDashboard from '@/components/admin/AdminDashboard'

async function getDashboardData() {
  const [categories, items, totalItems, totalCategories] = await Promise.all([
    prisma.category.findMany({
      include: {
        items: true
      },
      orderBy: {
        name: 'asc'
      }
    }),
    prisma.item.findMany({
      include: {
        category: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    }),
    prisma.item.count(),
    prisma.category.count()
  ])

  return {
    categories,
    recentItems: items,
    stats: {
      totalItems,
      totalCategories,
      availableItems: await prisma.item.count({ where: { available: true } }),
      unavailableItems: await prisma.item.count({ where: { available: false } })
    }
  }
}

export default async function Dashboard() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/admin/login')
  }

  const data = await getDashboardData()

  return <AdminDashboard data={data} session={session} />
}