'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import toast from 'react-hot-toast'

interface ImageUploadProps {
  currentImage?: string
  onImageChange: (imageUrl: string) => void
  onImageUrlChange: (url: string) => void
}

export default function ImageUpload({ currentImage, onImageChange, onImageUrlChange }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadMethod, setUploadMethod] = useState<'upload' | 'url'>('upload')
  const [imageUrl, setImageUrl] = useState(currentImage || '')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      toast.error('Invalid file type. Only JPEG, PNG, and WebP are allowed.')
      return
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      toast.error('File too large. Maximum size is 5MB.')
      return
    }

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (response.ok) {
        const fullImageUrl = result.imageUrl
        setImageUrl(fullImageUrl)
        onImageChange(fullImageUrl)
        toast.success('Image uploaded successfully!')
      } else {
        toast.error(result.message || 'Upload failed')
      }
    } catch (error) {
      toast.error('Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  const handleUrlChange = (url: string) => {
    setImageUrl(url)
    onImageUrlChange(url)
  }

  const handleRemoveImage = () => {
    setImageUrl('')
    onImageChange('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700">
        Item Image
      </label>

      {/* Upload Method Toggle */}
      <div className="flex gap-2 mb-4">
        <button
          type="button"
          onClick={() => setUploadMethod('upload')}
          className={`px-4 py-2 text-sm rounded-lg transition-colors ${
            uploadMethod === 'upload'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Upload File
        </button>
        <button
          type="button"
          onClick={() => setUploadMethod('url')}
          className={`px-4 py-2 text-sm rounded-lg transition-colors ${
            uploadMethod === 'url'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Image URL
        </button>
      </div>

      {/* Current Image Preview */}
      {imageUrl && (
        <div className="relative">
          <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
            <Image
              src={imageUrl}
              alt="Preview"
              fill
              className="object-cover"
              onError={() => {
                toast.error('Failed to load image')
                setImageUrl('')
                onImageChange('')
              }}
            />
          </div>
          <button
            type="button"
            onClick={handleRemoveImage}
            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm transition-colors"
          >
            ×
          </button>
        </div>
      )}

      {/* Upload Method Content */}
      {uploadMethod === 'upload' ? (
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isUploading}
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                Uploading...
              </div>
            ) : (
              'Choose Image File'
            )}
          </button>
          
          <p className="text-xs text-gray-500 text-center">
            Supported formats: JPEG, PNG, WebP • Max size: 5MB
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => handleUrlChange(e.target.value)}
            className="input-field"
            placeholder="https://example.com/image.jpg"
          />
          <p className="text-xs text-gray-500">
            Enter a direct link to an image file
          </p>
        </div>
      )}
    </div>
  )
}