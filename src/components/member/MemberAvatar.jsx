import { useState } from 'react'
import { User } from 'lucide-react'

const SIZE_CLASSES = {
  sm: 'w-7 h-7',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
  xl: 'w-24 h-24',
}

const ICON_CLASSES = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
  xl: 'w-10 h-10',
}

export function MemberAvatar({ src, name = 'Member', size = 'md', className = '' }) {
  const [failedSrc, setFailedSrc] = useState('')
  const showImage = Boolean(src) && failedSrc !== src

  return (
    <div
      className={`${SIZE_CLASSES[size] || SIZE_CLASSES.md} rounded-full overflow-hidden shrink-0 border border-white/15 bg-linear-to-br from-zinc-800 via-zinc-900 to-black flex items-center justify-center ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          onError={() => setFailedSrc(src)}
          className="w-full h-full object-cover"
        />
      ) : (
        <User
          className={`${ICON_CLASSES[size] || ICON_CLASSES.md} text-amber-200/80`}
          aria-hidden="true"
        />
      )}
    </div>
  )
}
