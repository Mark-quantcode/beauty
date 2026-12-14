import { useState } from 'react';
import { Scissors } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F0EAE6] text-[#5E575A] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Scissors className="w-6 h-6 mb-2 text-[#8B1E3F]" aria-hidden="true" />
        <span className="text-xs font-medium text-[#181517] line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  // Root-relative paths break on GitHub Pages (served from /repo-name/), so
  // prefix them with Vite's base URL.
  const resolved = src.startsWith('/') && !src.startsWith('//')
    ? import.meta.env.BASE_URL + src.slice(1)
    : src;

  return (
    <img
      src={resolved}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
