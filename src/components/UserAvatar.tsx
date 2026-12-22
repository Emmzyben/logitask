import { useEffect, useState } from 'react';

interface Props {
  name: string;
  imageUrl?: string | null;
  className?: string;
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase() || '?';
}

export function UserAvatar({ name, imageUrl, className = 'h-10 w-10' }: Props) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => setImageFailed(false), [imageUrl]);

  if (imageUrl && !imageFailed) {
    return (
      <img
        src={imageUrl}
        alt={`${name}'s profile`}
        onError={() => setImageFailed(true)}
        className={`${className} shrink-0 rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      aria-label={`${name}'s initials`}
      className={`${className} shrink-0 rounded-full flex items-center justify-center bg-amber-100 text-amber-800 font-semibold`}
    >
      {initials(name)}
    </span>
  );
}
