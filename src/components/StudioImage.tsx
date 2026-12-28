import React, { useState } from 'react';
import { Film } from 'lucide-react';

interface StudioImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const StudioImage: React.FC<StudioImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1d1333] via-[#120d21] to-[#08060e] text-[#c4b5fd]/70 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Film className="h-6 w-6 opacity-70" />
        {fallbackLabel && (
          <span className="mt-2 px-3 text-center text-xs font-medium text-[#ddd6fe]/75">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
