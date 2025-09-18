import Image from 'next/image'

interface UnifiedImageProps {
  src: string | null
  alt: string
  className?: string
}

export default function UnifiedImage({
  src,
  alt,
  className = ''
}: UnifiedImageProps) {
  return (
    <div className={`aspect-square bg-gray-100 rounded-lg overflow-hidden ${className}`}>
      <Image
        src={src || '/placeholder-food.svg'}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover object-center"
        style={{
          objectFit: 'cover',
          width: '100%',
          height: '100%'
        }}
      />
    </div>
  )
}
