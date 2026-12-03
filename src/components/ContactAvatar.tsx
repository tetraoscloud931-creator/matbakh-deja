import { useState } from 'react';
import { WhatsAppIcon } from './Icons';

interface ContactAvatarProps {
  photoUrl: string;
  name: string;
  className?: string;
}

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('');

  return initials || 'MD';
}

export default function ContactAvatar({
  photoUrl,
  name,
  className = 'h-10 w-10',
}: ContactAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPhoto = Boolean(photoUrl) && failedSrc !== photoUrl;

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-gold-400/10 text-gold-300 ${className}`}
      aria-hidden="true"
    >
      {showPhoto ? (
        <img
          src={photoUrl}
          alt=""
          className="h-full w-full rounded-full object-cover"
          draggable={false}
          onError={() => setFailedSrc(photoUrl)}
        />
      ) : (
        <span className="font-ruqaa text-sm leading-none">{getInitials(name)}</span>
      )}
      <span className="absolute -bottom-0.5 -end-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-cream-50 ring-2 ring-espresso-950">
        <WhatsAppIcon className="h-2.5 w-2.5" />
      </span>
    </span>
  );
}
