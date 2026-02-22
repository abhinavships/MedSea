import { cn } from '../../utils/cn';

const sizes = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
  '2xl': 'w-24 h-24 text-2xl',
};

export function Avatar({ 
  src, 
  name, 
  size = 'md', 
  status,
  className = '' 
}) {
  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <div className={cn('relative inline-flex', className)}>
      <div className={cn(
        'flex items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-medical-teal text-white font-semibold flex-shrink-0',
        sizes[size]
      )}>
        {src ? (
          <img src={src} alt={name || 'Avatar'} className="w-full h-full object-cover rounded-full" />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      {status && (
        <span className={cn(
          'absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-gray-900',
          status === 'online' && 'bg-emerald-500',
          status === 'offline' && 'bg-gray-400',
          status === 'busy' && 'bg-red-500',
          status === 'away' && 'bg-amber-500',
        )} />
      )}
    </div>
  );
}