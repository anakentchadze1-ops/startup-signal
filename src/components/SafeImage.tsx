import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
  eager?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackGradient = 'from-rose-400 via-violet-500 to-sky-400',
  eager = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br ${fallbackGradient} text-white ${className}`}
      >
        <div className="flex flex-col items-center gap-2 p-4 text-center">
          <Sparkles className="h-7 w-7 opacity-90" />
          <span className="text-xs font-medium opacity-90 max-w-[16ch]">{alt}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
