import { forwardRef } from 'react';

export const Input = forwardRef(({ 
  label, 
  error, 
  leftIcon, 
  rightIcon,
  className = '',
  ...props 
}, ref) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          className={`
            w-full px-4 py-2.5 bg-white dark:bg-slate-800 
            border border-slate-200 dark:border-slate-700 rounded-lg 
            focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 
            transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500
            text-slate-900 dark:text-white
            ${leftIcon ? 'pl-10' : ''}
            ${rightIcon ? 'pr-10' : ''}
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
            ${className}
          `}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {rightIcon}
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';