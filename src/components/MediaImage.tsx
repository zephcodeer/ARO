import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';

export function MediaImage({
  src,
  alt,
  className,
  fallbackLabel,
  objectPosition,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  objectPosition?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div className="media-fallback" role={alt ? 'img' : undefined} aria-label={alt || fallbackLabel || 'Place artwork'}>
        <Compass size={24} strokeWidth={1.6} aria-hidden="true" />
        {fallbackLabel && <span>{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={objectPosition ? { objectPosition } : undefined}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
