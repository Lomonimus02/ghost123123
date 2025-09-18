'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import Image from 'next/image'
import ImageUpload from './ImageUpload'

interface Item {
  id: string
  name: string
  description: string | null
  price: number
  image: string | null
  available: boolean
  categoryId: string
  category: {
    id: string
    name: string
  }
}

interface Category {
  id: string
  name: string
  items: Item[]
}

interface ItemManagerProps {
  categories: Category[]
}

export default function ItemManager({ categories: initialCategories }: ItemManagerProps) {
  const [categories, setCategories] = useState(initialCategories)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    categoryId: '',
    available: true
  })
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const allItems = categories.flatMap(cat => 
    cat.items.map(item => ({
      ...item,
      category: { id: cat.id, name: cat.name }
    }))
  )

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      image: '',
      categoryId: categories[0]?.id || '',
      available: true
    })
    setEditingItem(null)
  }

  const openModal = (item?: Item) => {
    if (item) {
      setEditingItem(item)
      setFormData({
        name: item.name,
        description: item.description || '',
        price: item.price.toString(),
        image: item.image || '',
        categoryId: item.categoryId,
        available: item.available
      })
    } else {
      resetForm()
    }
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    resetForm()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const url = editingItem ? `/api/admin/items/${editingItem.id}` : '/api/admin/items'
      const method = editingItem ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price)
        }),
      })

      if (response.ok) {
        toast.success(editingItem ? 'Item updated successfully' : 'Item created successfully')
        closeModal()
        router.refresh()
      } else {
        const error = await response.json()
        toast.error(error.message || 'Operation failed')
      }
    } catch (error) {
      toast.error('Operation failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return

    try {
      const response = await fetch(`/api/admin/items/${itemId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('Item deleted successfully')
        router.refresh()
      } else {
        toast.error('Failed to delete item')
      }
    } catch (error) {
      toast.error('Failed to delete item')
    }
  }

  const toggleAvailability = async (item: Item) => {
    try {
      const response = await fetch(`/api/admin/items/${item.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: item.name,
          description: item.description,
          price: item.price,
          image: item.image,
          categoryId: item.categoryId,
          available: !item.available
        }),
      })

      if (response.ok) {
        toast.success(`Item ${!item.available ? 'enabled' : 'disabled'}`)
        router.refresh()
      } else {
        toast.error('Failed to update item')
      }
    } catch (error) {
      toast.error('Failed to update item')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-light text-gray-900">Menu Items</h2>
        <button
          onClick={() => openModal()}
          className="btn-primary"
          disabled={categories.length === 0}
        >
          Add New Item
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-gray-500">No categories available. Please create categories first.</p>
        </div>
      ) : (
        <>
          {/* Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allItems.map((item) => (
              <div key={item.id} className="card">
                {/* Item Image */}
                <div className="relative aspect-square bg-gray-100 overflow-hidden">
                  <Image
                    src={item.image || '/placeholder-food.svg'}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover object-center"
                    style={{ 
                      objectFit: 'cover',
                      width: '100%',
                      height: '100%'
                    }}
                  />
                  
                  {/* Availability Toggle */}
                  <button
                    onClick={() => toggleAvailability(item)}
                    className={`absolute top-3 right-3 px-2 py-1 text-xs font-medium rounded-full ${
                      item.available 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {item.available ? 'Available' : 'Unavailable'}
                  </button>
                </div>

                {/* Item Details */}
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    <span className="text-lg font-bold text-primary-600">
                      AED {item.price.toFixed(2)}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-2">{item.category?.name || 'Unknown Category'}</p>
                  
                  {item.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {item.description}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => openModal(item)}
                      className="flex-1 btn-secondary text-sm py-2"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {allItems.length === 0 && (
            <div className="card p-8 text-center">
              <p className="text-gray-500">No items yet. Click "Add New Item" to get started!</p>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">
                {editingItem ? 'Edit Item' : 'Add New Item'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="input-field"
                    required
                  >
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price (AED)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field"
                    rows={3}
                  />
                </div>

                <ImageUpload
                  currentImage={formData.image}
                  onImageChange={(imageUrl) => setFormData({ ...formData, image: imageUrl })}
                  onImageUrlChange={(imageUrl) => setFormData({ ...formData, image: imageUrl })}
                />

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="available"
                    checked={formData.available}
                    onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  />
                  <label htmlFor="available" className="ml-2 text-sm text-gray-700">
                    Available for customers
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 btn-primary disabled:opacity-50"
                  >
                    {isLoading ? 'Saving...' : (editingItem ? 'Update' : 'Create')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}