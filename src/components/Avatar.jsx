import { getInitials } from '../data/seedData';

const TONES = [
  'bg-amberwarm-100 text-amberwarm-700',
  'bg-conservatory-100 text-conservatory-700',
  'bg-sky-100 text-sky-800',
  'bg-rose-100 text-rose-800',
  'bg-ivory-200 text-ink',
];

const getTone = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return TONES[Math.abs(hash) % TONES.length];
};

export default function Avatar({ name, src, size = 'md', className = '' }) {
  const dims =
    size === 'xl'
      ? 'h-16 w-16 text-lg'
      : size === 'lg'
      ? 'h-12 w-12 text-base'
      : size === 'sm'
      ? 'h-8 w-8 text-xs'
      : 'h-10 w-10 text-sm';

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${dims} shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm ${className}`}
      />
    );
  }

  return (
    <div
      className={`${dims} ${getTone(name)} shrink-0 rounded-full flex items-center justify-center font-display font-bold ring-2 ring-white ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
